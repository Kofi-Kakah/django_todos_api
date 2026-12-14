
# Count and Q let Django calculate summary numbers in the database. Q is used
# for conditional counts such as "only count rows where completed=True".
from django.db.models import Count, Q
# Django REST Framework (DRF) provides the API viewset, search/order filters,
# custom endpoint decorator, and JSON response used by the React app.
from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Todo
from .serializers import TodoSerializer


class TodoViewSet(viewsets.ModelViewSet):
    # ModelViewSet supplies the standard list/create/read/update/delete API.
    # React's todoApi calls these routes, for example GET /api/todos/ and
    # PATCH /api/todos/1/.
    queryset = Todo.objects.all()
    # Convert Todo model rows to JSON on output and validate JSON sent by React.
    serializer_class = TodoSerializer

    # These filters read URL query parameters. React sends search text as
    # ?search=... and ordering can be requested with ?ordering=... .
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["title", "description"]
    ordering_fields = ["created_at", "due_date", "priority"]
    ordering = ["-created_at"]

    def get_queryset(self):
        # DRF calls this before returning a list. Start with all todos, then
        # narrow the database query according to optional URL parameters sent
        # by React (for example /api/todos/?completed=true on Completed page).
        queryset = super().get_queryset()
        completed = self.request.query_params.get("completed")
        priority = self.request.query_params.get("priority")

        # Query parameters arrive as text, so recognize only the two explicit
        # boolean strings. An omitted/invalid value leaves the list unfiltered.
        if completed in {"true", "false"}:
            queryset = queryset.filter(completed=(completed == "true"))
        # Accept only priorities defined by the model; ignore unknown values.
        if priority in {choice.value for choice in Todo.Priority}:
            queryset = queryset.filter(priority=priority)

        return queryset

    @action(detail=False, methods=["get"])
    def stats(self, request):
        # A custom collection endpoint at /api/todos/stats/. The React overview
        # calls it separately from the todo list to fill its statistic cards.
        counts = Todo.objects.aggregate(
            total=Count("id"),
            completed_count=Count(
                "id",
                filter=Q(completed=True)
            ),
            pending=Count(
                "id",
                filter=Q(completed=False)
            ),
            high_priority=Count(
                "id",
                filter=Q(priority="high", completed=False)
            ),
        )

        # Empty database counts can be None, so use zero for safe arithmetic.
        total = counts["total"] or 0
        done = counts["completed_count"] or 0

        # DRF turns this Python dictionary into JSON for React to consume.
        return Response({
            "total": total,
            "completed": done,
            "pending": counts["pending"] or 0,
            "high_priority": counts["high_priority"] or 0,
            "completion_rate": round((done / total) * 100) if total else 0,
        })
