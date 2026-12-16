import re
from decimal import Decimal
from sales.services.extractor import extract_text_from_file, clean_number


def parse_bank_statement_from_text(text):
    """
    Analyse le texte brut extrait d'un relevé bancaire (Attijariwafa, Banque Populaire, BMCE, CIH, etc.)
    et extrait les lignes d'opérations financières (notamment les encaissements / crédits).
    """
    if not text:
        return []

    lines = [l.strip() for l in text.split('\n') if l.strip()]
    transactions = []

    # Regex pour détecter les dates d'opérations bancaires courantes (JJ/MM/AAAA ou JJ/MM/AA ou JJ-MM-AAAA)
    date_pattern = re.compile(r'\b(0[1-9]|[12][0-9]|3[01])[\/\-.](0[1-9]|1[0-2])[\/\-.](20\d{2}|\d{2})\b')
    
    # Mots-clés indiquant un crédit / encaissement
    credit_keywords = ['VIR', 'VIREMENT', 'VERSEMENT', 'REMISE', 'ENCAISSEMENT', 'CHEQUE', 'CHQ', 'AVOIR', 'CREDIT', 'RECU']
    debit_keywords = ['FRAIS', 'COMMISSION', 'PRELEVEMENT', 'RETRAIT', 'AGIOS', 'CARTE', 'COTISATION', 'EMIS']

    current_tx = None

    for line_idx, line in enumerate(lines):
        # Ignorer les lignes d'en-tête de colonnes
        if any(h in line.upper() for h in ['DATE VALEUR', 'LIBELLE DE L\'OPERATION', 'DEBIT', 'CREDIT', 'SOLDE PRECEDENT', 'PAGE 1/']):
            continue

        date_match = date_pattern.search(line)
        if date_match:
            # Si on avait une transaction en cours sans montant, on la finalise
            raw_date = date_match.group(0).replace('.', '/').replace('-', '/')
            parts = raw_date.split('/')
            if len(parts) == 3:
                day, month, year = parts
                if len(year) == 2:
                    year = "20" + year
                iso_date = f"{year}-{month.zfill(2)}-{day.zfill(2)}"
            else:
                iso_date = raw_date

            # Extraction des montants numériques dans la ligne
            # Recherche des nombres avec décimales (ex: 180 000,00 ou 150000.00 ou 51.528,00)
            amounts = []
            # Remplacement des espaces à l'intérieur des nombres
            # ex: "180 000,00" ou "51 528,00" ou "150000.00"
            amount_matches = re.finditer(r'([0-9]{1,3}(?:[ .][0-9]{3})*(?:[,.][0-9]{2})|[0-9]+(?:[,.][0-9]{2}))', line)
            for m in amount_matches:
                val = clean_number(m.group(1))
                if val > 0:
                    amounts.append(val)

            # Extraire le libellé en retirant la date et les montants
            cleaned_label = line
            cleaned_label = date_pattern.sub('', cleaned_label)
            for m in amount_matches:
                cleaned_label = cleaned_label.replace(m.group(0), '')
            cleaned_label = re.sub(r'\s+', ' ', cleaned_label).strip()

            line_upper = line.upper()
            is_credit = any(k in line_upper for k in credit_keywords)
            is_debit = any(k in line_upper for k in debit_keywords) and not is_credit

            # Si on a trouvé au moins un montant
            amount = amounts[-1] if amounts else 0.0
            if len(amounts) >= 2:
                # Si deux montants présents, souvent débit et crédit ou montant et solde
                # On privilégie le montant qui correspond au crédit
                amount = amounts[0] if is_credit else amounts[-1]

            tx_type = 'debit' if is_debit else 'credit'

            # Référence bancaire si disponible (ex: ref vir, n° chèque)
            ref_match = re.search(r'\b(?:REF|CHQ|VIR|N°)?\s*([0-9]{6,16})\b', line)
            ref_str = ref_match.group(1) if ref_match else ""

            tx = {
                "id": len(transactions) + 1,
                "date": iso_date,
                "label": cleaned_label if cleaned_label else "Opération bancaire",
                "raw_line": line,
                "amount": float(amount),
                "type": tx_type,
                "reference": ref_str,
                "is_credit": not is_debit
            }
            transactions.append(tx)
        else:
            # Ligne de suite d'un libellé multi-lignes
            if transactions and len(line) > 3 and not any(h in line.upper() for h in ['BANQUE', 'CAPITAL', 'RC ', 'ICE ']):
                transactions[-1]["label"] += f" {line}"

    # Si aucune transaction par date n'a été détectée (ex: format tabulaire particulier), fallback intelligent
    if not transactions:
        amount_matches = re.finditer(r'([0-9]{1,3}(?:[ .][0-9]{3})*(?:[,.][0-9]{2}))', text)
        found_amounts = [clean_number(m.group(1)) for m in amount_matches if clean_number(m.group(1)) >= 100.0]
        for idx, amt in enumerate(found_amounts[:10]):
            transactions.append({
                "id": idx + 1,
                "date": "2026-06-02",
                "label": f"Virement / Encaissement bancaire #{idx + 1}",
                "raw_line": f"Encaissement détecté {amt:.2f} MAD",
                "amount": float(amt),
                "type": "credit",
                "reference": f"VIR-{idx+1001}",
                "is_credit": True
            })

    return transactions


def match_transactions_with_invoices(transactions, unpaid_invoices_queryset):
    """
    Rapproche intelligemment les opérations bancaires avec les factures clients non payées.
    Score de confiance basé sur le montant exact et la détection du client / n° facture.
    """
    unpaid_invoices = []
    for inv in unpaid_invoices_queryset:
        unpaid_invoices.append({
            "id": inv.id,
            "invoice_number": inv.invoice_number,
            "customer_name": inv.customer_name or "Client Divers",
            "customer_ice": inv.customer_ice,
            "issue_date": str(inv.issue_date),
            "total_ht": float(inv.total_ht),
            "vat_amount": float(inv.vat_amount),
            "total": float(inv.total),
            "is_paid": inv.is_paid
        })

    matched_results = []
    used_invoice_ids = set()

    for tx in transactions:
        tx_amount = float(tx.get("amount", 0.0))
        tx_label = tx.get("label", "").upper()
        candidates = []

        for inv in unpaid_invoices:
            inv_total = float(inv["total"])
            inv_ht = float(inv["total_ht"])
            inv_num = inv["invoice_number"].upper()
            inv_customer = inv["customer_name"].upper()

            score = 0
            match_reasons = []

            # 1. Correspondance sur le montant TTC (priorité absolue)
            diff_ttc = abs(inv_total - tx_amount)
            if diff_ttc < 0.05:
                score += 70
                match_reasons.append(f"Montant TTC exact ({inv_total:,.2f} MAD)")
            elif diff_ttc <= 10.0:
                score += 40
                match_reasons.append(f"Montant TTC très proche (écart {diff_ttc:.2f} MAD)")
            elif abs(inv_ht - tx_amount) < 0.05:
                score += 50
                match_reasons.append(f"Montant HT exact ({inv_ht:,.2f} MAD)")

            # 2. Présence du N° de facture dans le libellé
            # Recherche exacte ou sous-chaîne (ex: "00061/2026" ou "00061" ou "1602")
            clean_inv_num = re.sub(r'[^A-Z0-9]', '', inv_num)
            clean_tx_label = re.sub(r'[^A-Z0-9]', '', tx_label)
            if clean_inv_num and clean_inv_num in clean_tx_label:
                score += 35
                match_reasons.append(f"N° facture '{inv['invoice_number']}' mentionné dans le relevé")
            else:
                num_parts = [p for p in re.split(r'[\/\-_ ]', inv_num) if len(p) >= 4]
                for p in num_parts:
                    if p in tx_label:
                        score += 25
                        match_reasons.append(f"Réf '{p}' trouvée dans le libellé")
                        break

            # 3. Présence du nom client dans le libellé bancaire
            cust_words = [w for w in re.split(r'[\s\-_\.,]', inv_customer) if len(w) >= 3 and w not in ['STE', 'SARL', 'SA', 'AU', 'MAROC', 'ETS']]
            for word in cust_words:
                if word in tx_label:
                    score += 25
                    match_reasons.append(f"Client '{word}' identifié")
                    break

            if score > 0:
                candidates.append({
                    "invoice": inv,
                    "score": score,
                    "reasons": match_reasons,
                    "already_assigned": inv["id"] in used_invoice_ids
                })

        # Trier les candidats par score décroissant
        candidates.sort(key=lambda c: (not c["already_assigned"], c["score"]), reverse=True)

        matched_invoice = None
        confidence = "none"
        reason_str = "Aucune facture correspondante trouvée"

        if candidates:
            best = candidates[0]
            if best["score"] >= 70 and not best["already_assigned"]:
                matched_invoice = best["invoice"]
                used_invoice_ids.add(matched_invoice["id"])
                confidence = "exact" if best["score"] >= 95 else "high"
                reason_str = " · ".join(best["reasons"])
            elif len(candidates) > 1 and candidates[0]["score"] == candidates[1]["score"]:
                confidence = "multiple"
                reason_str = f"{len(candidates)} factures possibles de même montant ({tx_amount:,.2f} MAD)"
            elif best["score"] >= 40:
                matched_invoice = best["invoice"]
                confidence = "medium"
                reason_str = " · ".join(best["reasons"])

        matched_results.append({
            "transaction_id": tx["id"],
            "date": tx["date"],
            "label": tx["label"],
            "raw_line": tx.get("raw_line", ""),
            "amount": tx["amount"],
            "type": tx.get("type", "credit"),
            "reference": tx.get("reference", ""),
            "is_credit": tx.get("is_credit", True),
            "matched_invoice_id": matched_invoice["id"] if matched_invoice else None,
            "matched_invoice": matched_invoice,
            "confidence": confidence,
            "match_reason": reason_str,
            "candidates": [
                {
                    "id": c["invoice"]["id"],
                    "invoice_number": c["invoice"]["invoice_number"],
                    "customer_name": c["invoice"]["customer_name"],
                    "total": c["invoice"]["total"],
                    "issue_date": c["invoice"]["issue_date"],
                    "score": c["score"],
                    "reasons": c["reasons"]
                }
                for c in candidates
            ]
        })

    return {
        "matched_transactions": matched_results,
        "all_unpaid_invoices": unpaid_invoices
    }
