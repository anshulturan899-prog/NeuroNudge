const crypto = require('crypto');
const fs = require('fs');

/**
 * Account Manager simulating password storage and verification
 */
class AccountManager {
    constructor() {
        this.database = {};
    }

    /**
     * VULNERABILITY 1: Using MD5 for Password Hashing
     * MD5 is mathematically broken and vulnerable to collision attacks (two inputs producing same result).
     * Furthermore, it is incredibly fast, meaning an attacker can compute billions of
     * MD5 hashes per second, making brute-force and dictionary attacks trivial.
     */
    registerUserMd5(username, password) {
        console.log(`Registering ${username} using MD5...`);
        const hash = crypto.createHash('md5').update(password).digest('hex');
        
        this.database[username] = {
            salt: null, // No salt used!
            hash: hash,
            algo: 'md5'
        };
        console.log(`Saved hash for ${username}: ${hash}`);
    }

    /**
     * VULNERABILITY 2: Using SHA1 (Also broken)
     * While slightly better than MD5, SHA-1 is also considered practically broken
     * for cryptographic applications by major organizations (NIST, Google, etc.)
     */
    registerUserSha1(username, password) {
        console.log(`Registering ${username} using SHA1...`);
        const hash = crypto.createHash('sha1').update(password).digest('hex');
        
        this.database[username] = {
            salt: null,
            hash: hash,
            algo: 'sha1'
        };
        console.log(`Saved hash for ${username}: ${hash}`);
    }

    /**
     * SECURE IMPLEMENTATION 1: PBKDF2 with a random salt
     * PBKDF2 is a key derivation function that applies a pseudorandom function 
     * (like HMAC-SHA256) multiple times, slowing down attackers significantly.
     */
    registerUserSecure(username, password) {
        console.log(`Registering ${username} securely (PBKDF2)...`);
        
        // Generate a random 16-byte salt
        const salt = crypto.randomBytes(16).toString('hex');
        const iterations = 100000; // Recommended minimum
        const keylen = 64;
        const digest = 'sha512';

        crypto.pbkdf2(password, salt, iterations, keylen, digest, (err, derivedKey) => {
            if (err) throw err;
            const hash = derivedKey.toString('hex');
            
            this.database[username] = {
                salt: salt,
                hash: hash,
                algo: 'pbkdf2',
                iterations: iterations
            };
            console.log(`Saved secure hash for ${username}: [TRUNCATED]${hash.substring(0, 15)}...`);
        });
    }

    verifyUser(username, passwordAttempt) {
        const userRec = this.database[username];
        if (!userRec) return false;

        if (userRec.algo === 'md5') {
            const attemptHash = crypto.createHash('md5').update(passwordAttempt).digest('hex');
            return attemptHash === userRec.hash;
        } 
        
        if (userRec.algo === 'sha1') {
             const attemptHash = crypto.createHash('sha1').update(passwordAttempt).digest('hex');
             return attemptHash === userRec.hash;
        }
        
        // In reality, PBKDF2 verification requires the callback/async comparison
        return false; // Mocked
    }
}

// ---- Demonstration ---- //

const manager = new AccountManager();

// Generate some sample hashes
manager.registerUserMd5("user1", "mypassword123");
manager.registerUserSha1("user2", "admin");
manager.registerUserSecure("user3", "SuperSecretComplexPwd!");

// Simulating why MD5 is bad - Rainbow Table / Dictionary Attack Concept
// Because 'mypassword123' hashes exactly to 'e6b72a6b4a5323a6cc2290d235882fb2' every single time
// Attackers pre-compute these lists.

console.log("\nAttempting login verifications:");
console.log(`user1 + mypassword123 -> ${manager.verifyUser("user1", "mypassword123")}`);
console.log(`user1 + wrongpass -> ${manager.verifyUser("user1", "wrongpass")}`);