#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_COMMAND_LEN 256
#define MAX_INPUT_LEN 100

void ping_host_insecure(const char* ip_address) {
    char command[MAX_COMMAND_LEN];
    
    // VULNERABILITY: Command Injection
    // The function uses snprintf to construct a shell command directly using unvalidated user input.
    // If the ip_address contains characters like ';' or '|', it can execute arbitrary commands.
    snprintf(command, sizeof(command), "ping -c 3 %s", ip_address);
    
    printf("\n[Insecure] Executing: %s\n", command);
    
    // system() passes the string directly to /bin/sh
    system(command);
}

// In C, completely securing system calls against all shell metas characters manually is hard.
// Best practice is to use execvp or similar functions that do not invoke a shell.
// Below is a simplified mock representing the approach.
void ping_host_secure_mock(const char* ip_address) {
    printf("\n[Secure] Attempting to ping: %s\n", ip_address);
    
    // A VERY basic manual validation check (not comprehensive for all OSes)
    // A robust system would avoid system() entirely.
    int valid = 1;
    for (int i = 0; ip_address[i] != '\0'; i++) {
        char c = ip_address[i];
        if (!((c >= '0' && c <= '9') || c == '.' || c == ':')) {
            valid = 0;
            break;
        }
    }
    
    if (!valid) {
        printf("Error: Invalid characters detected in IP address. Execution blocked.\n");
        return;
    }
    
    char command[MAX_COMMAND_LEN];
    snprintf(command, sizeof(command), "ping -c 3 %s", ip_address);
    printf("Mock Executing securely verified input: %s\n", command);
    // system(command); // In a real scenario we'd use execvp
}

int main() {
    printf("Network Diagnostic Tool\n");
    printf("----------------------------\n");
    
    // 1. Normal expected usage
    printf("\n--- Normal Usage ---");
    // ping_host_insecure("8.8.8.8"); // Uncomment to see actual ping
    printf("\nSimulated normal execution...\n");
    
    // 2. Exploit: Command Injection
    // Instead of just an IP, we append ` ; ls -la` which opens a second command in the shell
    // The constructed command is: ping -c 3 127.0.0.1 ; ls -la
    const char* malicious_input = "127.0.0.1 ; cat /etc/passwd";
    
    printf("\n--- Command Injection Attempt ---");
    // Depending on the OS, this will execute the first command, then the injected one.
    ping_host_insecure(malicious_input);
    
    // 3. Trying exploit on the secured (validated) version
    printf("\n--- Secure Validation Attempt ---");
    ping_host_secure_mock(malicious_input);
    ping_host_secure_mock("127.0.0.1");

    return 0;
}
