"""Central Supabase configuration and startup validation."""

import os
import socket
from functools import lru_cache
from urllib.parse import urlparse

from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv
import httpx
from supabase import create_client


load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()

def bucket_exists(bucket_name: str) -> bool:
    """
    Check if a Supabase bucket exists.
    """
    try:
        # List all buckets
        response = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).storage.list_buckets()
        
        # Debug: print bucket names
        bucket_names = [bucket.name for bucket in response]
        print(f"Available buckets: {bucket_names}")
        
        # Check if the given bucket_name is in the list
        return bucket_name in bucket_names
    except Exception as e:
        print(f"Error checking bucket: {e}")
        return False
    

@lru_cache(maxsize=1)
def validate_supabase_config() -> None:
    """Raise a clear error if Supabase is invalid, unreachable, or unauthorized."""
    if not SUPABASE_URL:
        raise ImproperlyConfigured("SUPABASE_URL is missing from the environment.")

    parsed_url = urlparse(SUPABASE_URL)
    if parsed_url.scheme != "https" or not parsed_url.hostname:
        raise ImproperlyConfigured(
            "SUPABASE_URL must be a valid HTTPS URL, for example "
            "https://your-project-ref.supabase.co."
        )

    if not SUPABASE_SERVICE_ROLE_KEY:
        raise ImproperlyConfigured(
            "SUPABASE_SERVICE_ROLE_KEY is missing from the environment."
        )

    try:
        socket.getaddrinfo(parsed_url.hostname, 443)
    except socket.gaierror as exc:
        raise ImproperlyConfigured(
            f"Cannot resolve Supabase hostname '{parsed_url.hostname}'. "
            "Check SUPABASE_URL, your internet connection, or DNS settings."
        ) from exc

    # This authenticated request verifies that the key is valid and has access
    # to Supabase Storage. Client creation alone does not validate a key.
    try:
        create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).storage.list_buckets()
    except httpx.HTTPStatusError as exc:
        if exc.response.status_code in (401, 403):
            raise ImproperlyConfigured(
                "Supabase rejected SUPABASE_SERVICE_ROLE_KEY. Use the service_role "
                "key from Supabase Dashboard > Settings > API."
            ) from exc
        raise ImproperlyConfigured(
            f"Supabase Storage validation failed with HTTP {exc.response.status_code}."
        ) from exc
    except Exception as exc:
        raise ImproperlyConfigured(
            "Could not reach Supabase to validate its credentials. Check your "
            "network connection, firewall, SUPABASE_URL, and Supabase status."
        ) from exc


@lru_cache(maxsize=1)
def get_supabase_client():
    """Return one reusable Supabase client after configuration is validated."""
    validate_supabase_config()
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)


def get_public_bucket_url(bucket_name: str) -> str:
    """Build the public base URL for a Supabase Storage bucket."""
    validate_supabase_config()

    
    
    if not bucket_exists(bucket_name):
            raise ImproperlyConfigured(
                f"Supabase bucket '{bucket_name}' does not exist. Create it in the Supabase dashboard."
            )
    return f"{SUPABASE_URL}/storage/v1/object/public/{bucket_name}/"
