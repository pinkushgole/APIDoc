# serializers.py
from rest_framework import serializers
from .models import User

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, min_length=6)

    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'email', 'phone_number', 'dob', 'password']

    def create(self, validated_data):
        password = validated_data.pop('password')  # password alag nikala
        user = User.objects.create(**validated_data)
        user.set_password(password)  # password ko hash karna (agar aap custom User model me extend karte ho)
        user.save()
        return user
