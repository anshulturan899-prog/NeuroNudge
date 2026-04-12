#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// Mocking some sqlite3 structures to keep this script standalone without requiring actual libs
typedef struct { int dummy; } sqlite3;
typedef struct { int dummy; } sqlite3_stmt;

#define SQLITE_OK 0
#define SQLITE_ROW 100
#define SQLITE_DONE 101

// Mock functions simulating sqlite3 API
int sqlite3_open(const char *filename, sqlite3 **ppDb) { return SQLITE_OK; }
int sqlite3_close(sqlite3 *db) { return SQLITE_OK; }
const char *sqlite3_errmsg(sqlite3 *db) { return "Mock Error"; }
int sqlite3_prepare_v2(sqlite3 *db, const char *zSql, int nByte, sqlite3_stmt **ppStmt, const char **pzTail) {
    printf("[DB] Preparing query: %s\n", zSql);
    return SQLITE_OK;
}
int sqlite3_bind_text(sqlite3_stmt *pStmt, int i, const char *zData, int n, void (*xDel)(void*)) { return SQLITE_OK; }
int sqlite3_step(sqlite3_stmt *pStmt) {
    static int calls = 0;
    return (calls++ % 2 == 0) ? SQLITE_ROW : SQLITE_DONE;
}
sqlite3_stmt *sqlite3_finalize(sqlite3_stmt *pStmt) { return NULL; }
const unsigned char *sqlite3_column_text(sqlite3_stmt *pStmt, int iCol) { return (const unsigned char*)"mock_data"; }
int sqlite3_exec(sqlite3 *db, const char *sql, int (*callback)(void*,int,char**,char**), void *arg, char **errmsg) {
    printf("[DB] Executing raw query: %s\n", sql);
    return SQLITE_OK;
}

// Global DB Handle
sqlite3* db;

void init_db() {
    sqlite3_open(":memory:", &db);
}

void close_db() {
    sqlite3_close(db);
}

// -----------------------------------------------------

void lookup_user_insecure(const char* username) {
    printf("\n--- Insecure Lookup for '%s' ---\n", username);
    char query[512];
    
    // VULNERABILITY: Constructing SQL query using string concatenation (sprintf)
    // If username contains single quotes, the SQL syntax is manipulated.
    sprintf(query, "SELECT id, email, role FROM users WHERE username = '%s';", username);
    
    char* err_msg = 0;
    int rc = sqlite3_exec(db, query, NULL, 0, &err_msg);
    if (rc != SQLITE_OK) {
        printf("SQL error: %s\n", sqlite3_errmsg(db));
    }
}

void lookup_user_secure(const char* username) {
    printf("\n--- Secure Lookup for '%s' ---\n", username);
    char *query = "SELECT id, email, role FROM users WHERE username = ?;";
    sqlite3_stmt *stmt;
    
    // PREPARED STATEMENT
    int rc = sqlite3_prepare_v2(db, query, -1, &stmt, NULL);
    if (rc != SQLITE_OK) {
        printf("Failed to prepare statement.\n");
        return;
    }
    
    // BIND PARAMETER
    sqlite3_bind_text(stmt, 1, username, -1, NULL); // Using SQLITE_STATIC/NULL for mock
    
    printf("[DB] Query prepared. Parameters bound safely by the database engine.\n");
    while (sqlite3_step(stmt) == SQLITE_ROW) {
        printf("Found user data: %s\n", sqlite3_column_text(stmt, 0));
        break; // mock output
    }
    
    sqlite3_finalize(stmt);
}

int main() {
    init_db();
    
    // Normal Usage
    lookup_user_insecure("john_doe");
    
    // SQL Injection Attack 1: Logic Bypass
    // We send payload "' OR ''='"
    // The query becomes: SELECT * FROM users WHERE username = '' OR ''='';
    // This returns all users in the database since ''='' is always true.
    lookup_user_insecure("' OR ''='");
    
    // SQL Injection Attack 2: Union Based Exfiltration
    // The query becomes: SELECT ... WHERE username = 'admin' UNION SELECT credit_card FROM payments --'
    lookup_user_insecure("admin' UNION SELECT credit_card FROM payments --");
    
    // Secure Execution:
    // The database treats "' OR ''='" as the literal string name, not as SQL commands.
    lookup_user_secure("' OR ''='");
    
    close_db();
    return 0;
}
