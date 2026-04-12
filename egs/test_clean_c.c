#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <stdbool.h>

#define MAX_ITEMS 100
#define NAME_LENGTH 50

typedef struct {
    uint32_t item_id;
    char name[NAME_LENGTH];
    double price;
    uint32_t stock_quantity;
    bool is_available;
} Product;

typedef struct {
    Product items[MAX_ITEMS];
    uint32_t count;
} Inventory;

void initialize_inventory(Inventory *inv) {
    if (inv == NULL) return;
    inv->count = 0;
    memset(inv->items, 0, sizeof(inv->items));
}

bool add_product(Inventory *inv, uint32_t id, const char *name, double price, uint32_t stock) {
    if (inv == NULL || name == NULL) return false;
    if (inv->count >= MAX_ITEMS) {
        fprintf(stderr, "Error: Inventory is full. Cannot add '%s'.\n", name);
        return false;
    }

    Product *new_item = &inv->items[inv->count];
    new_item->item_id = id;
    
    // SAFE: strncpy with explicit null termination
    strncpy(new_item->name, name, NAME_LENGTH - 1);
    new_item->name[NAME_LENGTH - 1] = '\0';
    
    new_item->price = price;
    new_item->stock_quantity = stock;
    new_item->is_available = (stock > 0);
    
    inv->count++;
    return true;
}

Product* find_product_by_id(Inventory *inv, uint32_t id) {
    if (inv == NULL) return NULL;
    
    for (uint32_t i = 0; i < inv->count; i++) {
        if (inv->items[i].item_id == id) {
            return &inv->items[i];
        }
    }
    return NULL;
}

bool update_stock(Inventory *inv, uint32_t id, int32_t quantity_change) {
    Product *item = find_product_by_id(inv, id);
    if (item == NULL) {
        fprintf(stderr, "Error: Product ID %u not found.\n", id);
        return false;
    }

    // Check for underflow prevention
    if (quantity_change < 0 && item->stock_quantity < (uint32_t)(-quantity_change)) {
         fprintf(stderr, "Error: Insufficient stock for Product %u.\n", id);
         return false;
    }

    item->stock_quantity += quantity_change;
    item->is_available = (item->stock_quantity > 0);
    return true;
}

void print_inventory(const Inventory *inv) {
    if (inv == NULL) return;
    
    printf("\n==== Current Inventory ====\n");
    printf("%-5s | %-25s | %-10s | %-10s | %-10s\n", "ID", "Name", "Price", "Stock", "Status");
    printf("----------------------------------------------------------------------\n");
    
    for (uint32_t i = 0; i < inv->count; i++) {
        const Product *p = &inv->items[i];
        printf("%-5u | %-25s | $%-9.2f | %-10u | %-10s\n",
               p->item_id, p->name, p->price, p->stock_quantity,
               p->is_available ? "In Stock" : "Out of Stock");
    }
    printf("===========================\n\n");
}

int main() {
    Inventory store_inventory;
    initialize_inventory(&store_inventory);

    printf("System Booting... Loading default items...\n");
    
    add_product(&store_inventory, 101, "Wireless Mouse", 29.99, 150);
    add_product(&store_inventory, 102, "Mechanical Keyboard", 120.50, 45);
    add_product(&store_inventory, 103, "USB-C Hub", 45.00, 80);
    add_product(&store_inventory, 104, "4K Monitor", 350.00, 20);
    add_product(&store_inventory, 105, "Ergonomic Chair", 250.00, 0); 
    
    print_inventory(&store_inventory);

    printf("Simulating sales updates...\n");
    update_stock(&store_inventory, 101, -5);
    update_stock(&store_inventory, 102, -10);
    update_stock(&store_inventory, 105, 10); 
    update_stock(&store_inventory, 104, -25); 
    
    print_inventory(&store_inventory);

    printf("System shutting down successfully. Clean memory states.\n");
    return EXIT_SUCCESS;
}
