from rest_framework.test import APITestCase
from rest_framework import status
from .models import Todo

class TodoAPITests(APITestCase):
    def test_create_todo(self):
        response = self.client.post("/api/todos/", {
            "title": "Learn Django",
            "description": "Build a REST API",
            "priority": "high",
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Todo.objects.count(), 1)

    def test_reject_blank_title(self):
        response = self.client.post("/api/todos/", {"title": "   "}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_stats(self):
        Todo.objects.create(title="Done", completed=True)
        Todo.objects.create(title="Pending")
        response = self.client.get("/api/todos/stats/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["total"], 2)
        self.assertEqual(response.data["completed"], 1)
