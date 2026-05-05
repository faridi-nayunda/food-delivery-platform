from django.core.cache import cache
import logging

logger = logging.getLogger(__name__)

class CacheUtils:

    @staticmethod
    def get_cached_data(key: str):
        try:
            return cache.get(key)
        except Exception as e:
            logger.error(f"Redis cache error on get: {e}")
            return None

    @staticmethod
    def set_cached_data(key: str, value, timeout=300):
        try:
            cache.set(key, value, timeout)
        except Exception as e:
            logger.error(f"Redis cache error on set: {e}")

    @staticmethod
    def invalidate_cache(key: str):
        try:
            cache.delete(key)
        except Exception as e:
            logger.error(f"Redis cache error on delete: {e}")
            
    @staticmethod
    def invalidate_pattern(pattern: str):
        try:
            # Note: This is specific to django-redis
            cache.delete_pattern(pattern)
        except Exception as e:
            logger.error(f"Redis cache error on delete_pattern: {e}")
