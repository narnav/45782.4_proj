from app.db import db
from bson import ObjectId

def get_users():
    users = list(db.users.find({}, {
        "password": 0
    }))
    for u in users:
        u["_id"] = str(u["_id"])
    return users

def get_user_by_id(user_id):
    user = db.users.find_one({"_id": ObjectId(user_id)}, {
        "password": 0
    })
    if user:
        user["_id"] = str(user["_id"])
    return user

def get_user_addresses():
    addresses = list(db.user_addresses.find())
    for a in addresses:
        a["_id"] = str(a["_id"])
        a["user_id"] = str(a["user_id"])
    return addresses

def get_user_addresses_by_user(user_id):
    addresses = list(db.user_addresses.find({"user_id": ObjectId(user_id)}))
    for a in addresses:
        a["_id"] = str(a["_id"])
        a["user_id"] = str(a["user_id"])
    return addresses

def delete_user(user_id):
    db.users.delete_one({"_id": ObjectId(user_id)})