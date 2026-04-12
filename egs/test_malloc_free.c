#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_SESSIONS 5

typedef struct {
    int session_id;
    char *user_data;
    size_t data_size;
} Session;

Session* active_sessions[MAX_SESSIONS];

void init_sessions() {
    for (int i=0; i<MAX_SESSIONS; i++) {
        active_sessions[i] = NULL;
    }
}

Session* create_session(int id, const char* initial_data) {
    if (id < 0 || id >= MAX_SESSIONS) return NULL;
    
    if (active_sessions[id] != NULL) {
        printf("Session %d already exists!\n", id);
        return active_sessions[id];
    }
    
    // Allocate memory for the struct
    Session *s = (Session*)malloc(sizeof(Session));
    if (s == NULL) return NULL;
    
    s->session_id = id;
    s->data_size = strlen(initial_data) + 1;
    
    // Allocate memory for the internal buffer
    s->user_data = (char*)malloc(s->data_size);
    if (s->user_data == NULL) {
        free(s); // Clean up if internal alloc fails
        return NULL;
    }
    
    strcpy(s->user_data, initial_data);
    active_sessions[id] = s;
    return s;
}

void process_session_data(Session *s) {
    if (s == NULL || s->user_data == NULL) return;
    printf("Processing Data for Session %d: '%s'\n", s->session_id, s->user_data);
}

void end_session(int id) {
    if (id < 0 || id >= MAX_SESSIONS || active_sessions[id] == NULL) {
        printf("Invalid session ID %d\n", id);
        return;
    }
    
    Session *s = active_sessions[id];
    
    printf("Attempting to close session %d...\n", id);
    
    // Correct free: release internal buffer first, then the struct
    free(s->user_data);
    free(s);
    
    // IMPORTANT: Clear the pointer to avoid Use-After-Free
    active_sessions[id] = NULL; 
    printf("Session closed safely.\n");
}

void vulnerable_end_session(int id) {
    if (id < 0 || id >= MAX_SESSIONS || active_sessions[id] == NULL) return;
    
    Session *s = active_sessions[id];
    
    // VULNERABILITY 1: Memory Leak
    // We free the struct, but we forgot to free s->user_data!
    // This memory is now leaked and cannot be recovered.
    free(s);
    
    // VULNERABILITY 2: Dangling Pointer
    // We did not set active_sessions[id] to NULL
    // If someone calls process_session_data(active_sessions[id]) after this,
    // they will trigger a Use-After-Free condition.
}

int main() {
    init_sessions();
    
    printf("--- Valid Usage ---\n");
    Session *s1 = create_session(0, "User logged in safely");
    process_session_data(s1);
    end_session(0); 
    // Data is safely freed
    
    printf("\n--- Vulnerable Usage (Memory Leak & Dangling Pointer) ---\n");
    create_session(1, "User token ABC123XYZ");
    
    // Calling the bad free function
    vulnerable_end_session(1);
    
    // If we try to process it now...
    printf("Attempting to use freed memory (Use-After-Free)...\n");
    // Depending on OS and compiler, this might crash, print garbage, or print the old string!
    // Since active_sessions[1] is NOT NULL but points to freed memory, it bypasses the NULL check.
    // process_session_data(active_sessions[1]); // UNCOMMENT TO CRASH
    
    printf("\n--- Vulnerable Usage (Double Free) ---\n");
    create_session(2, "Critical payment data");
    Session *s2 = active_sessions[2];
    
    free(s2->user_data);
    // ... later in the code ...
    printf("Accidentally freeing the buffer again...\n");
    // free(s2->user_data); // UNCOMMENT TO CRASH (Double free or corruption abort)
    
    printf("Program finished.\n");
    return 0;
}
