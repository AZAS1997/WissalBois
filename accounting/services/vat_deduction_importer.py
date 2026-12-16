import io
import csv
import re
from datetime import datetime, date
from decimal import Decimal, InvalidOperation
from typing import Dict, Any, List, Tuple
from django.db import transaction
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

from accounting.models import VatDeductionEntry

# Caractères dangereux pour l'injection de formules dans Excel/CSV (CWE-1236)
FORMULA_PREFIXES = ('=', '+', '-', '@', '\t', '\r')

# Default company metadata for Wissal Bois
DEFAULT_METADATA = {
    'raison_sociale': 'WISSAL BOIS',
    'identifiant_fiscal': '45998838',
    'annee': 2026,
    'periode': 1,
    'regime': 1
}


def sanitize_input(value: Any) -> str:
    """Nettoie et sécurise les données textuelles."""
    if value is None:
        return ""
    text = str(value).strip().replace('\x00', '')
    if text.startswith(FORMULA_PREFIXES):
        text = "'" + text
    return text


def clean_decimal(value: Any) -> Decimal:
    """Validation et conversion stricte en Decimal."""
    if value is None or str(value).strip() == '':
        return Decimal('0.00')
    val_str = str(value).strip().replace(' ', '').replace('\xa0', '').replace(',', '.')
    val_str = re.sub(r'(?i)\b(mad|dhs|dh|eur|usd)\b', '', val_str).strip()
    if not val_str:
        return Decimal('0.00')
    if not re.match(r'^-?\d+(\.\d+)?$', val_str):
        raise ValueError(f"Valeur numérique invalide : '{value}'")
    dec = Decimal(val_str)
    if dec < Decimal('0'):
        raise ValueError("Le montant ne peut pas être négatif.")
    return dec.quantize(Decimal('0.01'))


def parse_date(value: Any) -> date | None:
    """Analyse sécurisée de dates (formats DD/MM/YYYY, YYYY-MM-DD, ou datetime)."""
    if value is None or str(value).strip() == '':
        return None
    if isinstance(value, (datetime, date)):
        return value.date() if isinstance(value, datetime) else value
    val_str = str(value).strip()
    for fmt in ('%d/%m/%Y', '%Y-%m-%d', '%d-%m-%Y', '%Y/%m/%d'):
        try:
            return datetime.strptime(val_str, fmt).date()
        except ValueError:
            continue
    return None


def generate_vat_deduction_excel(entries=None, metadata: Dict[str, Any] = None) -> bytes:
    """
    Génère le Relevé de déduction officiel au format Excel (.xlsx) conforme au canevas DGI.
    Réf : ADC080F-15E / Article 112 du Code Général des Impôts.
    """
    if metadata is None:
        metadata = DEFAULT_METADATA.copy()
    if entries is None:
        entries = VatDeductionEntry.objects.all().order_by('order_num', 'id')

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Releve_Deduction_TVA"
    ws.views.sheetView[0].showGridLines = True

    # Styles
    font_bold = Font(name="Calibri", size=10, bold=True)
    font_regular = Font(name="Calibri", size=10)
    font_header = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
    font_title = Font(name="Calibri", size=12, bold=True)
    font_subtitle = Font(name="Calibri", size=9, italic=True)

    fill_header = PatternFill(start_color="1E5A96", end_color="1E5A96", fill_type="solid")
    fill_zebra = PatternFill(start_color="F0F7FF", end_color="F0F7FF", fill_type="solid")
    fill_total = PatternFill(start_color="E2EDF8", end_color="E2EDF8", fill_type="solid")

    thin_border = Border(
        left=Side(style='thin', color='B0C4DE'),
        right=Side(style='thin', color='B0C4DE'),
        top=Side(style='thin', color='B0C4DE'),
        bottom=Side(style='thin', color='B0C4DE')
    )
    total_border = Border(
        left=Side(style='thin', color='1E5A96'),
        right=Side(style='thin', color='1E5A96'),
        top=Side(style='thin', color='1E5A96'),
        bottom=Side(style='double', color='1E5A96')
    )

    # 1. En-tête Métadonnées Entreprise (A2:D6)
    meta_rows = [
        ("RAISON SOCIAL", metadata.get('raison_sociale', 'WISSAL BOIS')),
        ("IDENTIFIANT FISCAL", metadata.get('identifiant_fiscal', '45998838')),
        ("ANNEE", metadata.get('annee', 2026)),
        ("PERIODE(MENSUELLE)", metadata.get('periode', 1)),
        ("REGIME", metadata.get('regime', 1)),
    ]

    for idx, (label, val) in enumerate(meta_rows, start=2):
        ws.merge_cells(start_row=idx, start_column=1, end_row=idx, end_column=2)
        cell_lbl = ws.cell(row=idx, column=1, value=label)
        cell_lbl.font = font_bold
        cell_lbl.border = thin_border
        ws.cell(row=idx, column=2).border = thin_border

        ws.merge_cells(start_row=idx, start_column=3, end_row=idx, end_column=4)
        cell_val = ws.cell(row=idx, column=3, value=val)
        cell_val.font = font_bold
        cell_val.alignment = Alignment(horizontal='center')
        cell_val.border = thin_border
        ws.cell(row=idx, column=4).border = thin_border

    # 2. Référence officielle en haut à droite
    ws.merge_cells("K6:M6")
    cell_ref = ws.cell(row=6, column=11, value="Modèle réf : ADC080F-15E / EDI-TVA")
    cell_ref.font = Font(name="Calibri", size=9, color="555555")
    cell_ref.alignment = Alignment(horizontal='right')

    # 3. Boîte de Titre central (Lignes 7)
    ws.merge_cells("G7:J7")
    cell_t1 = ws.cell(row=7, column=7, value="Relevé de déduction")
    cell_t1.font = font_title
    cell_t1.alignment = Alignment(horizontal='center', vertical='center')

    ws.merge_cells("G8:J8")
    cell_t2 = ws.cell(row=8, column=7, value="(Article 112 du Code Général des Impôts)")
    cell_t2.font = font_subtitle
    cell_t2.alignment = Alignment(horizontal='center', vertical='center')

    # Bordure autour du bloc titre
    for r in range(7, 9):
        for c in range(7, 11):
            ws.cell(row=r, column=c).border = thin_border

    # 4. Colonnes du Tableau (Ligne 9)
    headers = [
        ("ORD", 8, "center"),
        ("FACT_NUM", 16, "center"),
        ("DESIGNATION", 32, "left"),
        ("M_HT", 16, "right"),
        ("TVA", 14, "right"),
        ("M_TTC", 16, "right"),
        ("IF", 14, "center"),
        ("LIB_FRSS", 26, "left"),
        ("ICE_FRS", 18, "center"),
        ("TAUX", 10, "center"),
        ("MD_PAIE", 14, "center"),
        ("DATE_PAI", 14, "center"),
        ("DATE_FAC", 14, "center"),
    ]

    header_row = 9
    for col_idx, (col_name, col_width, align) in enumerate(headers, start=1):
        cell = ws.cell(row=header_row, column=col_idx, value=col_name)
        cell.font = font_header
        cell.fill = fill_header
        cell.alignment = Alignment(horizontal='center', vertical='center')
        cell.border = thin_border
        col_letter = get_column_letter(col_idx)
        ws.column_dimensions[col_letter].width = col_width

    # 5. Remplissage des Lignes
    current_row = 10
    total_ht = Decimal('0.00')
    total_tva = Decimal('0.00')
    total_ttc = Decimal('0.00')

    entry_list = list(entries)
    for idx, e in enumerate(entry_list, start=1):
        fill = fill_zebra if (idx % 2 == 0) else None
        
        ord_val = e.order_num if e.order_num else idx
        ht_val = float(e.montant_ht)
        tva_val = float(e.montant_tva)
        ttc_val = float(e.montant_ttc)

        total_ht += e.montant_ht
        total_tva += e.montant_tva
        total_ttc += e.montant_ttc

        row_data = [
            (ord_val, 'center', None),
            (e.fact_num, 'center', None),
            (e.designation, 'left', None),
            (ht_val, 'right', '#,##0.00'),
            (tva_val, 'right', '#,##0.00'),
            (ttc_val, 'right', '#,##0.00'),
            (e.if_fournisseur or '', 'center', None),
            (e.nom_fournisseur, 'left', None),
            (e.ice_fournisseur or '', 'center', None),
            (f"{float(e.taux):.0f}%" if e.taux == int(e.taux) else f"{float(e.taux):.2f}%", 'center', None),
            (e.mode_paiement, 'center', None),
            (e.date_paiement.strftime('%d/%m/%Y') if e.date_paiement else '', 'center', None),
            (e.date_facture.strftime('%d/%m/%Y') if e.date_facture else '', 'center', None),
        ]

        for col_idx, (val, align, num_fmt) in enumerate(row_data, start=1):
            c = ws.cell(row=current_row, column=col_idx, value=val)
            c.font = font_regular
            c.alignment = Alignment(horizontal=align, vertical='center')
            c.border = thin_border
            if fill:
                c.fill = fill
            if num_fmt:
                c.number_format = num_fmt

        current_row += 1

    # 6. Ligne de Totalisation
    ws.merge_cells(start_row=current_row, start_column=1, end_row=current_row, end_column=3)
    c_tot_lbl = ws.cell(row=current_row, column=1, value="TOTAUX GÉNÉRAUX (MAD)")
    c_tot_lbl.font = font_bold
    c_tot_lbl.alignment = Alignment(horizontal='center', vertical='center')
    c_tot_lbl.fill = fill_total

    for c_idx in range(1, 4):
        ws.cell(row=current_row, column=c_idx).border = total_border
        ws.cell(row=current_row, column=c_idx).fill = fill_total

    # Formules Sommes si des lignes existent, sinon valeurs 0
    if len(entry_list) > 0:
        ws.cell(row=current_row, column=4, value=f"=SUM(D10:D{current_row-1})")
        ws.cell(row=current_row, column=5, value=f"=SUM(E10:E{current_row-1})")
        ws.cell(row=current_row, column=6, value=f"=SUM(F10:F{current_row-1})")
    else:
        ws.cell(row=current_row, column=4, value=0.00)
        ws.cell(row=current_row, column=5, value=0.00)
        ws.cell(row=current_row, column=6, value=0.00)

    for c_idx in range(4, 7):
        c = ws.cell(row=current_row, column=c_idx)
        c.font = font_bold
        c.alignment = Alignment(horizontal='right', vertical='center')
        c.number_format = '#,##0.00'
        c.fill = fill_total
        c.border = total_border

    for c_idx in range(7, 14):
        c = ws.cell(row=current_row, column=c_idx)
        c.fill = fill_total
        c.border = total_border

    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return output.getvalue()


def generate_vat_deduction_template() -> bytes:
    """Génère le modèle Excel officiel pré-rempli avec deux exemples types."""
    sample_entries = [
        VatDeductionEntry(
            order_num=1,
            fact_num="FA-2026-0042",
            designation="Bois Rouge Suède 1er Choix (Chevrons)",
            montant_ht=Decimal('45000.00'),
            montant_tva=Decimal('9000.00'),
            montant_ttc=Decimal('54000.00'),
            if_fournisseur="18273645",
            nom_fournisseur="BOIS DU NORD SARL",
            ice_fournisseur="001827364500092",
            taux=Decimal('20.00'),
            mode_paiement="Virement",
            date_paiement=date(2026, 1, 15),
            date_facture=date(2026, 1, 10),
            annee=2026,
            periode=1,
            regime=1
        ),
        VatDeductionEntry(
            order_num=2,
            fact_num="FC-9912",
            designation="Transport & Déchargement Grumes Port Casa",
            montant_ht=Decimal('6500.00'),
            montant_tva=Decimal('910.00'),
            montant_ttc=Decimal('7410.00'),
            if_fournisseur="29384756",
            nom_fournisseur="ATLAS TRANS LOGISTIQUE",
            ice_fournisseur="002938475600018",
            taux=Decimal('14.00'),
            mode_paiement="Chèque",
            date_paiement=date(2026, 1, 20),
            date_facture=date(2026, 1, 18),
            annee=2026,
            periode=1,
            regime=1
        )
    ]
    return generate_vat_deduction_excel(entries=sample_entries)


def import_vat_deduction_from_file(file_obj, clear_existing: bool = False, annee: int = 2026, periode: int = 1) -> Dict[str, Any]:
    """
    Importe un fichier Excel (.xlsx) ou CSV selon le canevas officiel du Relevé de déduction.
    Protection complète contre l'injection de formules, validation stricte et atomicité.
    """
    filename = getattr(file_obj, 'name', 'upload.xlsx').lower()
    rows_raw = []

    if filename.endswith('.csv'):
        content = file_obj.read()
        if isinstance(content, bytes):
            for encoding in ('utf-8-sig', 'utf-8', 'latin-1', 'cp1252'):
                try:
                    text_content = content.decode(encoding)
                    break
                except UnicodeDecodeError:
                    continue
            else:
                text_content = content.decode('utf-8', errors='ignore')
        else:
            text_content = content

        reader = csv.reader(io.StringIO(text_content))
        rows_raw = list(reader)
    else:
        wb = openpyxl.load_workbook(file_obj, data_only=True)
        ws = wb.active
        for row in ws.iter_rows(values_only=True):
            rows_raw.append(list(row))

    if not rows_raw:
        return {'status': 'error', 'message': "Le fichier est vide ou n'a pas pu être lu."}

    # Détecter la ligne d'en-tête du tableau (recherche de FACT_NUM / DESIGNATION / M_HT)
    header_idx = -1
    col_map = {}

    for idx, row in enumerate(rows_raw[:25]):
        row_str = [str(c or '').strip().upper() for c in row]
        if any('FACT_NUM' in c or 'N° FACTURE' in c or 'FACTURE' in c for c in row_str) and \
           any('DESIGNATION' in c or 'DÉSIGNATION' in c for c in row_str):
            header_idx = idx
            for c_idx, cell_txt in enumerate(row_str):
                clean_txt = re.sub(r'[^A-Z0-9_]', '', cell_txt)
                if 'ORD' in clean_txt:
                    col_map['ord'] = c_idx
                elif 'FACT' in clean_txt:
                    col_map['fact_num'] = c_idx
                elif 'DESIGNATION' in clean_txt:
                    col_map['designation'] = c_idx
                elif clean_txt in ('M_HT', 'MHT', 'MONTANTHT', 'HT'):
                    col_map['m_ht'] = c_idx
                elif clean_txt in ('TVA', 'MONTANTTVA'):
                    col_map['tva'] = c_idx
                elif clean_txt in ('M_TTC', 'MTTC', 'MONTANTTTC', 'TTC'):
                    col_map['m_ttc'] = c_idx
                elif clean_txt in ('IF', 'IDENTIFIANTFISCAL'):
                    col_map['if'] = c_idx
                elif 'FRSS' in clean_txt or 'FOURNISSEUR' in clean_txt or 'LIB' in clean_txt:
                    col_map['nom_frss'] = c_idx
                elif 'ICE' in clean_txt:
                    col_map['ice_frs'] = c_idx
                elif 'TAUX' in clean_txt:
                    col_map['taux'] = c_idx
                elif 'PAIE' in clean_txt or 'MODE' in clean_txt:
                    col_map['mode_paie'] = c_idx
                elif 'DATE_PAI' in clean_txt or 'DATEPAI' in clean_txt or 'DATE_REG' in clean_txt:
                    col_map['date_pai'] = c_idx
                elif 'DATE_FAC' in clean_txt or 'DATEFAC' in clean_txt:
                    col_map['date_fac'] = c_idx
            break

    if header_idx == -1 or 'fact_num' not in col_map:
        # Si en-tête standard non trouvé par mot-clé, mapper par ordre canonique du canevas
        # ORD(0), FACT_NUM(1), DESIGNATION(2), M_HT(3), TVA(4), M_TTC(5), IF(6), LIB_FRSS(7), ICE_FRS(8), TAUX(9), MD_PAIE(10), DATE_PAI(11), DATE_FAC(12)
        if len(rows_raw) > 9:
            header_idx = 8  # Ligne 9 standard (index 8)
            col_map = {
                'ord': 0, 'fact_num': 1, 'designation': 2, 'm_ht': 3, 'tva': 4, 'm_ttc': 5,
                'if': 6, 'nom_frss': 7, 'ice_frs': 8, 'taux': 9, 'mode_paie': 10,
                'date_pai': 11, 'date_fac': 12
            }
        else:
            return {
                'status': 'error',
                'message': "Impossible de localiser l'en-tête du tableau. Assurez-vous d'utiliser le canevas officiel avec les colonnes FACT_NUM, DESIGNATION, M_HT, TVA..."
            }

    # Extraction des métadonnées entreprise si présentes
    doc_annee = annee
    doc_periode = periode
    for r in rows_raw[:8]:
        for c_idx, cell in enumerate(r):
            txt = str(cell or '').upper()
            if 'ANNEE' in txt and c_idx + 1 < len(r):
                try:
                    val = int(re.sub(r'\D', '', str(r[c_idx + 1])))
                    if 2000 <= val <= 2100:
                        doc_annee = val
                except (ValueError, TypeError):
                    pass
            elif 'PERIODE' in txt and c_idx + 1 < len(r):
                try:
                    val = int(re.sub(r'\D', '', str(r[c_idx + 1])))
                    if 1 <= val <= 12:
                        doc_periode = val
                except (ValueError, TypeError):
                    pass

    parsed_entries: List[VatDeductionEntry] = []
    errors: List[str] = []
    current_ord = 1

    for row_idx, row in enumerate(rows_raw[header_idx + 1:], start=header_idx + 2):
        if not row or all(c is None or str(c).strip() == '' for c in row):
            continue

        # Arrêt si ligne de totalisation
        first_cell = str(row[0] or '').strip().upper()
        if 'TOTAL' in first_cell or 'TOTAUX' in first_cell:
            continue

        def get_val(key):
            idx = col_map.get(key)
            if idx is not None and idx < len(row):
                return row[idx]
            return None

        fact_num = sanitize_input(get_val('fact_num'))
        if not fact_num:
            continue  # Ligne vide sans numéro de facture

        designation = sanitize_input(get_val('designation')) or "Fourniture diverse"
        nom_frss = sanitize_input(get_val('nom_frss')) or "Fournisseur inconnu"
        if_frs = sanitize_input(get_val('if'))
        ice_frs = sanitize_input(get_val('ice_frs'))
        mode_paie = sanitize_input(get_val('mode_paie')) or "Virement"

        # Montants
        try:
            m_ht = clean_decimal(get_val('m_ht'))
            m_tva = clean_decimal(get_val('tva'))
            m_ttc_raw = get_val('m_ttc')
            if m_ttc_raw is not None and str(m_ttc_raw).strip() != '':
                m_ttc = clean_decimal(m_ttc_raw)
            else:
                m_ttc = (m_ht + m_tva).quantize(Decimal('0.01'))
        except ValueError as e:
            errors.append(f"Ligne {row_idx} ({fact_num}) : {str(e)}")
            continue

        # Taux de TVA
        taux_raw = get_val('taux')
        try:
            if taux_raw is not None and str(taux_raw).strip() != '':
                clean_taux_str = str(taux_raw).replace('%', '').strip().replace(',', '.')
                taux = Decimal(clean_taux_str)
            else:
                # Déduire le taux si possible
                if m_ht > Decimal('0'):
                    taux = ((m_tva / m_ht) * Decimal('100')).quantize(Decimal('0.01'))
                else:
                    taux = Decimal('20.00')
        except (ValueError, InvalidOperation):
            taux = Decimal('20.00')

        # N° d'ordre
        ord_raw = get_val('ord')
        try:
            ord_num = int(ord_raw) if ord_raw else current_ord
        except (ValueError, TypeError):
            ord_num = current_ord

        date_pai = parse_date(get_val('date_pai'))
        date_fac = parse_date(get_val('date_fac'))

        entry = VatDeductionEntry(
            order_num=ord_num,
            fact_num=fact_num,
            designation=designation,
            montant_ht=m_ht,
            montant_tva=m_tva,
            montant_ttc=m_ttc,
            if_fournisseur=if_frs,
            nom_fournisseur=nom_frss,
            ice_fournisseur=ice_frs,
            taux=taux,
            mode_paiement=mode_paie,
            date_paiement=date_pai,
            date_facture=date_fac,
            annee=doc_annee,
            periode=doc_periode,
            regime=1
        )
        parsed_entries.append(entry)
        current_ord += 1

    if not parsed_entries and errors:
        return {
            'status': 'error',
            'message': f"Erreur lors de l'import : aucune ligne valide trouvée.",
            'errors': errors[:10]
        }

    # Sauvegarde atomique dans la base de données
    with transaction.atomic():
        if clear_existing:
            VatDeductionEntry.objects.all().delete()
        
        created = VatDeductionEntry.objects.bulk_create(parsed_entries)

    tot_ht = sum(e.montant_ht for e in parsed_entries)
    tot_tva = sum(e.montant_tva for e in parsed_entries)
    tot_ttc = sum(e.montant_ttc for e in parsed_entries)

    return {
        'status': 'success',
        'imported_count': len(created),
        'total_ht': float(tot_ht),
        'total_tva': float(tot_tva),
        'total_ttc': float(tot_ttc),
        'annee': doc_annee,
        'periode': doc_periode,
        'errors_count': len(errors),
        'errors': errors[:5]
    }
