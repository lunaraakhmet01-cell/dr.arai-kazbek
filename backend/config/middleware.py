from django.http import HttpResponse


class SimpleCorsMiddleware:
    """Lightweight CORS middleware for /api/ endpoints during local & decoupled deployment."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith('/api/') and request.method == 'OPTIONS':
            response = HttpResponse(status=204)
        else:
            response = self.get_response(request)

        if request.path.startswith('/api/'):
            origin = request.headers.get('Origin', '*')
            response['Access-Control-Allow-Origin'] = origin if origin else '*'
            response['Access-Control-Allow-Methods'] = 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
            response['Access-Control-Allow-Headers'] = 'Content-Type, Accept, Authorization'
            response['Access-Control-Max-Age'] = '86400'

        return response
