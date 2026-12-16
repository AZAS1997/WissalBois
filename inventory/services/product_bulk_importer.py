import io
import csv
import re
from decimal import Decimal, InvalidOperation
from typing import Dict, Any, List, Tuple
from django.db import transaction
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

from inventory.models import Product
from partners.models import Supplier


# Caractères dangereux pour l'injection de formules dans Excel/CSV (CWE-1236)
FORMULA_PREFIXES = ('=', '+', '-', '@', '\t', '\r')

# Mapping flexible des colonnes autorisées
HEADER_MAPPING = {
    'sku': ['sku', 'ref', 'réf', 'reference', 'référence', 'code', 'code_produit', 'code article', 'code_article', 'art_code'],
    'name': ['name', 'nom', 'designation', 'désignation', 'libelle', 'libellé', 'produit', 'article', 'description'],
    'unit': ['unit', 'unite', 'unité', 'uom', 'mesure', 'conditionnement'],
    'unit_price': ['unit_price', 'prix', 'prix_unitaire', 'prix_ht', 'pu', 'pu_ht', 'tarif', 'prix_unitaire_ht', 'prix unitaire ht', 'montant ht'],
    'supplier': ['supplier', 'fournisseur', 'nom_fournisseur', 'code_fournisseur']
}


def sanitize_input(value: Any) -> str:
    """
    Nettoie et sécurise les données textuelles:
    1. Troncature et suppression des caractères nuls (\x00) pour prévenir les injections C / SQL.
    2. Protection contre l'injection de formules Excel/CSV (=, +, -, @).
    3. Suppression des espaces superflus.
    """
    if value is None:
        return ""
    text = str(value).strip().replace('\x00', '')
    
    # Neutralisation de l'injection de formule si la chaîne commence par un symbole d'évaluation
    if text.startswith(FORMULA_PREFIXES):
        text = "'" + text
        
    return text


def clean_decimal(value: Any) -> Decimal:
    """
    Validation et conversion stricte en Decimal.
    Toute tentative d'injection SQL textuelle (ex: '10; DROP TABLE...') lèvera une ValueError.
    """
    if value is None or str(value).strip() == '':
        return Decimal('0.00')
    
    val_str = str(value).strip().replace(' ', '').replace('\xa0', '').replace(',', '.')
    # Supprimer les devises éventuelles (MAD, DHS, DH, EUR, USD)
    val_str = re.sub(r'(?i)\b(mad|dhs|dh|eur|usd)\b', '', val_str).strip()
    
    if not val_str:
        return Decimal('0.00')
        
    # Vérification stricte du format décimal : rejette toute tentative d'injection SQL ou caractères parasites
    if not re.match(r'^-?\d+(\.\d+)?$', val_str):
        raise ValueError(f"Caractères non numériques détectés dans le prix : '{value}'")

    dec = Decimal(val_str)
    if dec < Decimal('0'):
        raise ValueError("Le prix unitaire ne peut pas être négatif.")
    if dec > Decimal('9999999999.99'):
        raise ValueError("Le prix unitaire dépasse la limite maximale autorisée.")
        
    return dec.quantize(Decimal('0.01'))


def clean_header_text(h: Any) -> str:
    """Nettoie une chaîne d'en-tête (minuscules, sans ponctuation ni accents gênants)."""
    if h is None:
        return ""
    text = str(h).lower()
    text = re.sub(r'[\*\(\)\[\]\:\#\.\/\\]', ' ', text)
    text = re.sub(r'[\s_\-]+', ' ', text).strip()
    return text


def detect_headers(raw_headers: List[str]) -> Dict[str, int]:
    """
    Identifie l'index de chaque colonne en se basant sur le dictionnaire de synonymes HEADER_MAPPING.
    Prend en compte les annotations telles que 'Référence (SKU) *' ou 'Prix Unitaire HT (MAD)'.
    """
    col_indexes = {}
    cleaned_headers = [clean_header_text(h) for h in raw_headers]

    for idx, h in enumerate(cleaned_headers):
        if not h:
            continue
        words = set(h.split())
        for field, synonyms in HEADER_MAPPING.items():
            if field in col_indexes:
                continue
            for syn in synonyms:
                syn_clean = clean_header_text(syn)
                # Correspondance exacte, ou mot-clé présent, ou inclusion
                if syn_clean == h or syn_clean in words or syn_clean in h or (len(h) > 2 and h in syn_clean):
                    col_indexes[field] = idx
                    break
                
    return col_indexes


def parse_rows_from_file(file_obj, filename: str) -> Tuple[List[str], List[List[Any]]]:
    """
    Extrait les en-têtes et les lignes de données à partir d'un fichier .xlsx, .xls ou .csv.
    """
    name_lower = filename.lower()
    
    if name_lower.endswith(('.xlsx', '.xlsm', '.xltx')):
        wb = openpyxl.load_workbook(file_obj, data_only=True)
        sheet = wb.active
        all_rows = list(sheet.iter_rows(values_only=True))
        if not all_rows:
            return [], []
        headers = [str(c) if c is not None else '' for c in all_rows[0]]
        data_rows = all_rows[1:]
        return headers, data_rows
        
    elif name_lower.endswith('.csv'):
        content = file_obj.read()
        if isinstance(content, bytes):
            # Détection de l'encodage (UTF-8, UTF-8 avec BOM, ou Latin-1)
            for enc in ('utf-8-sig', 'utf-8', 'latin-1'):
                try:
                    text_content = content.decode(enc)
                    break
                except UnicodeDecodeError:
                    continue
            else:
                text_content = content.decode('utf-8', errors='ignore')
        else:
            text_content = str(content)
            
        # Détection du séparateur (; , ou \t)
        sample = text_content[:2048]
        try:
            sniffer = csv.Sniffer()
            dialect = sniffer.sniff(sample, delimiters=';,\t')
            delimiter = dialect.delimiter
        except Exception:
            delimiter = ';' if ';' in sample else ','
            
        reader = csv.reader(io.StringIO(text_content), delimiter=delimiter)
        all_rows = list(reader)
        if not all_rows:
            return [], []
        headers = all_rows[0]
        data_rows = all_rows[1:]
        return headers, data_rows
        
    else:
        raise ValueError("Format de fichier non supporté. Veuillez téléverser un fichier Excel (.xlsx) ou CSV (.csv).")


def import_products_from_file(file_obj, filename: str, update_existing: bool = True) -> Dict[str, Any]:
    """
    Importation sécurisée en masse de produits depuis un fichier Excel ou CSV.
    
    Garanties de sécurité:
    - Utilisation stricte de l'ORM Django paramétré (ZERO requêtes SQL brutes ou concaténées).
    - Validation rigoureuse des types, longueurs et formats.
    - Transaction atomique pour garantir la cohérence en base.
    - Protection contre l'injection de formules et de caractères de contrôle.
    """
    headers, raw_rows = parse_rows_from_file(file_obj, filename)
    if not headers or not raw_rows:
        return {
            "success": False,
            "error": "Le fichier téléversé est vide ou ne contient aucune ligne de données.",
            "total_rows": 0,
            "created_count": 0,
            "updated_count": 0,
            "skipped_count": 0,
            "errors": []
        }
        
    col_map = detect_headers(headers)
    if 'sku' not in col_map or 'name' not in col_map:
        return {
            "success": False,
            "error": "Colonnes obligatoires manquantes : 'Référence (SKU)' et 'Désignation (Nom)'. "
                     f"En-têtes détectés : {', '.join([h for h in headers if h])}",
            "total_rows": len(raw_rows),
            "created_count": 0,
            "updated_count": 0,
            "skipped_count": 0,
            "errors": []
        }

    sku_idx = col_map['sku']
    name_idx = col_map['name']
    unit_idx = col_map.get('unit')
    price_idx = col_map.get('unit_price')
    supplier_idx = col_map.get('supplier')

    # Pré-chargement des fournisseurs existants via l'ORM Django (sécurisé)
    suppliers_cache = {s.name.upper(): s for s in Supplier.objects.all()}

    # Récupérer les SKUs existants en une seule requête ORM sécurisée
    existing_products_map = {p.sku.upper(): p for p in Product.objects.all()}

    created_list = []
    updated_list = []
    errors = []
    processed_skus_in_batch = set()

    for row_num, row in enumerate(raw_rows, start=2):
        if not row or all(c is None or str(c).strip() == '' for c in row):
            continue  # Ligne vide ignorée silencieusement

        # 1. Extraction et nettoyage du SKU
        raw_sku = row[sku_idx] if sku_idx < len(row) else ''
        sku = sanitize_input(raw_sku)
        if sku.startswith("'"):
            sku = sku[1:]  # Retirer le guillemet anti-formule pour le SKU
            
        if not sku:
            errors.append({"row": row_num, "sku": "", "error": "La référence SKU est obligatoire."})
            continue

        # Validation de sécurité sur le SKU : max 50 caractères
        if len(sku) > 50:
            errors.append({"row": row_num, "sku": sku[:20] + "...", "error": "Le SKU dépasse 50 caractères."})
            continue

        # Vérification des doublons dans le même fichier
        sku_upper = sku.upper()
        if sku_upper in processed_skus_in_batch:
            errors.append({"row": row_num, "sku": sku, "error": f"La référence SKU '{sku}' apparaît plusieurs fois dans le fichier."})
            continue
        processed_skus_in_batch.add(sku_upper)

        # 2. Extraction et validation de la désignation (Nom)
        raw_name = row[name_idx] if name_idx < len(row) else ''
        name = sanitize_input(raw_name)
        if not name:
            errors.append({"row": row_num, "sku": sku, "error": "La désignation du produit est obligatoire."})
            continue
        if len(name) > 200:
            name = name[:200]

        # 3. Extraction de l'unité
        raw_unit = row[unit_idx] if unit_idx is not None and unit_idx < len(row) else 'm3'
        unit = sanitize_input(raw_unit) or 'm3'
        if len(unit) > 50:
            unit = unit[:50]

        # 4. Extraction et conversion du prix unitaire (protection injection SQL)
        raw_price = row[price_idx] if price_idx is not None and price_idx < len(row) else '0'
        try:
            unit_price = clean_decimal(raw_price)
        except (ValueError, InvalidOperation) as e:
            errors.append({"row": row_num, "sku": sku, "error": f"Prix invalide '{raw_price}' : {str(e)}"})
            continue

        # 5. Fournisseur optionnel (recherche paramétrée sécurisée)
        supplier_obj = None
        if supplier_idx is not None and supplier_idx < len(row):
            supp_name = sanitize_input(row[supplier_idx])
            if supp_name:
                supplier_obj = suppliers_cache.get(supp_name.upper())

        # 6. Décision : Création ou Mise à jour
        if sku_upper in existing_products_map:
            if update_existing:
                prod = existing_products_map[sku_upper]
                prod.name = name
                prod.unit = unit
                prod.unit_price = unit_price
                if supplier_obj:
                    prod.supplier = supplier_obj
                updated_list.append(prod)
        else:
            new_prod = Product(
                sku=sku,
                name=name,
                unit=unit,
                unit_price=unit_price,
                supplier=supplier_obj
            )
            created_list.append(new_prod)

    # Enregistrement transactionnel atomique via l'ORM Django
    with transaction.atomic():
        if created_list:
            Product.objects.bulk_create(created_list)
        if updated_list:
            Product.objects.bulk_update(updated_list, ['name', 'unit', 'unit_price', 'supplier'])

    return {
        "success": True,
        "total_rows": len(raw_rows),
        "created_count": len(created_list),
        "updated_count": len(updated_list),
        "skipped_count": len(errors),
        "errors": errors,
        "message": f"Importation réussie : {len(created_list)} produit(s) créé(s), {len(updated_list)} mis à jour."
    }


def generate_product_excel_template() -> bytes:
    """
    Génère un classeur Excel modèle officiel (.xlsx) avec styles Wissal Bois
    prêt à l'emploi avec exemples et instructions.
    """
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Produits_Wissal_Bois"
    ws.views.sheetView[0].showGridLines = True

    # Couleurs et Styles Wissal Bois (Bleu Marine / Vert)
    header_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")
    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    sample_font = Font(name="Calibri", size=10)
    price_font = Font(name="Calibri", size=10, bold=True)
    
    thin_border = Border(
        left=Side(style='thin', color='CBD5E1'),
        right=Side(style='thin', color='CBD5E1'),
        top=Side(style='thin', color='CBD5E1'),
        bottom=Side(style='thin', color='CBD5E1')
    )

    headers = [
        ("Référence (SKU) *", 20, Alignment(horizontal="center")),
        ("Désignation Produit *", 45, Alignment(horizontal="left")),
        ("Unité", 15, Alignment(horizontal="center")),
        ("Prix Unitaire HT (MAD)", 22, Alignment(horizontal="right")),
        ("Fournisseur", 25, Alignment(horizontal="left"))
    ]

    for col_num, (title, width, align) in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col_num, value=title)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = align
        cell.border = thin_border
        col_letter = get_column_letter(col_num)
        ws.column_dimensions[col_letter].width = width

    # Données d'exemple représentatives de l'activité du bois
    sample_data = [
        ("CH-005", "Bois Chêne Rouge d'Amérique 27mm", "m3", 12500.00, ""),
        ("PIN-006", "Chevron Pin Sylvestre Traité Classe 4 (60x80mm)", "ml", 48.50, ""),
        ("HET-007", "Plateau Hêtre Blanc Avivé Sec Séchoir 40mm", "m3", 8900.00, ""),
        ("CP-008", "Panneau Contreplaqué Okoumé Hydrofuge 18mm", "m2", 215.00, ""),
        ("PAL-009", "Palette en Bois Reconditionnée Standard 1200x800", "pcs", 75.00, "")
    ]

    for row_idx, row_values in enumerate(sample_data, start=2):
        for col_idx, val in enumerate(row_values, start=1):
            cell = ws.cell(row=row_idx, column=col_idx, value=val)
            cell.font = sample_font
            cell.border = thin_border
            if col_idx == 1:
                cell.alignment = Alignment(horizontal="center")
            elif col_idx == 3:
                cell.alignment = Alignment(horizontal="center")
            elif col_idx == 4:
                cell.alignment = Alignment(horizontal="right")
                cell.number_format = '#,##0.00 "MAD"'
                cell.font = price_font

    output = io.BytesIO()
    wb.save(output)
    return output.getvalue()
