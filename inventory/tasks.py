from celery import shared_task
from inventory.models import StockMovement, Product, Warehouse

@shared_task
def create_stock_movement(product_id: int, warehouse_id: int, movement_type: str, quantity: float, note: str = ''):
    """Create a StockMovement record.
    movement_type must be one of the choices defined in StockMovement.MovementType.
    """
    product = Product.objects.get(pk=product_id)
    warehouse = Warehouse.objects.get(pk=warehouse_id)
    StockMovement.objects.create(
        product=product,
        warehouse=warehouse,
        movement_type=movement_type,
        quantity=quantity,
        note=note,
    )
    return f"Created {movement_type} of {quantity} for {product.sku} in {warehouse.name}"
