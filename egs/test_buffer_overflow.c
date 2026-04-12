#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_USERS 10
#define BUFFER_SIZE 64

typedef struct {
    int id;
    char username[BUFFER_SIZE];
    char role[16];
    int is_active;
} User;

User users[MAX_USERS];
int user_count = 0;

void init_users() {
    users[0].id = 1;
    strcpy(users[0].username, "admin");
    strcpy(users[0].role, "admin");
    users[0].is_active = 1;

    users[1].id = 2;
    strcpy(users[1].username, "guest");
    strcpy(users[1].role, "user");
    users[1].is_active = 1;

    user_count = 2;
}

void print_user(User u) {
    if (u.is_active) {
        printf("ID: %d | User: %s | Role: %s\n", u.id, u.username, u.role);
    }
}

void print_all_users() {
    printf("--- User List ---\n");
    for (int i = 0; i < user_count; i++) {
        print_user(users[i]);
    }
    printf("-----------------\n");
}

int find_user_by_name(const char *name) {
    for (int i = 0; i < user_count; i++) {
        if (strcmp(users[i].username, name) == 0 && users[i].is_active) {
            return i;
        }
    }
    return -1;
}

// Vulnerable function
void update_username(const char *old_name, const char *new_name) {
    int idx = find_user_by_name(old_name);
    if (idx != -1) {
        // VULNERABILITY: strcpy without length check can cause buffer overflow
        // If new_name is larger than BUFFER_SIZE (64), it will overwrite adjacent memory
        // like the 'role' field or other user records depending on struct packing and memory layout.
        strcpy(users[idx].username, new_name);
        printf("Username updated successfully.\n");
    } else {
        printf("User not found.\n");
    }
}

void menu() {
    printf("1. List users\n");
    printf("2. Update username\n");
    printf("3. Exit\n");
}

void execute_update() {
    char old_name[256];
    char new_name[256];

    printf("Enter current username: ");
    if (scanf("%255s", old_name) != 1) return;

    printf("Enter new username: ");
    if (scanf("%255s", new_name) != 1) return;

    update_username(old_name, new_name);
}

int main() {
    init_users();
    int choice = 0;

    printf("Welcome to User Management System v1.0\n");
    
    while (1) {
        menu();
        printf("Choice: ");
        if (scanf("%d", &choice) != 1) {
            break;
        }

        switch (choice) {
            case 1:
                print_all_users();
                break;
            case 2:
                execute_update();
                break;
            case 3:
                printf("Exiting system...\n");
                exit(0);
            default:
                printf("Invalid choice. Try again.\n");
        }
    }

    return 0;
}
