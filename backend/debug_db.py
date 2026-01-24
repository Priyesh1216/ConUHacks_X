import os
import pymongo
import certifi
from dotenv import load_dotenv

load_dotenv()
uri = os.getenv("MONGODB_URL")

print("--- MongoDB Connection Diagnostic ---")

def test_config(name, **kwargs):
    print(f"\nTesting: {name}")
    try:
        if "truststore" in name.lower():
            import truststore
            truststore.inject_into_ssl()
            
        client = pymongo.MongoClient(uri, serverSelectionTimeoutMS=5000, **kwargs)
        client.admin.command('ping')
        print("SUCCESS! Connected.")
        with open("connection_test.log", "a") as f:
            f.write(f"{name}: SUCCESS\n")
        return True
    except Exception as e:
        print(f"FAILED: {e}")
        with open("connection_test.log", "a") as f:
            f.write(f"{name}: FAILED - {e}\n")
        return False

# Clean log
if os.path.exists("connection_test.log"):
    os.remove("connection_test.log")

# 1. Standard
test_config("Standard (No SSL params)")

# 2. Certifi
test_config("Certifi (tlsCAFile)", tlsCAFile=certifi.where())

# 3. Insecure
test_config("Insecure (tlsAllowInvalidCertificates)", tlsAllowInvalidCertificates=True)

# 5. Truststore Context
try:
    import truststore
    import ssl
    ctx = truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    test_config("Truststore Context", tlsSSLContext=ctx)
except Exception as e:
    print(f"Truststore Context Failed: {e}")
