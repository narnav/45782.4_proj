from marshmallow import Schema, fields, validate, validates, ValidationError

class RegisterSchema(Schema):
    name = fields.Str(required=True, validate=validate.Length(min=1, max=120))
    email = fields.Email(required=True)
    password = fields.Str(required=True, validate=validate.Length(min=6, max=128))
    address = fields.Str(required=False, allow_none=True, validate=validate.Length(max=255))

class LoginSchema(Schema):
    email = fields.Email(required=True)
    password = fields.Str(required=True)

class UpdateProfileSchema(Schema):
    name = fields.Str(required=False, validate=validate.Length(min=1, max=120))
    address = fields.Str(required=False, allow_none=True, validate=validate.Length(max=255))

class CategorySchema(Schema):
    id = fields.Int(dump_only=True)
    name = fields.Str(required=True, validate=validate.Length(min=1, max=120))

class ProductCreateSchema(Schema):
    name = fields.Str(required=True, validate=validate.Length(min=1, max=255))
    category_id = fields.Int(required=True)
    price = fields.Float(required=True)
    image_url = fields.Str(required=False, allow_none=True, validate=validate.Length(max=500))
    stock_quantity = fields.Int(required=True, validate=validate.Range(min=0))
    description = fields.Str(required=False, allow_none=True)

class ProductUpdateSchema(Schema):
    name = fields.Str(required=False, validate=validate.Length(min=1, max=255))
    category_id = fields.Int(required=False)
    price = fields.Float(required=False)
    image_url = fields.Str(required=False, allow_none=True, validate=validate.Length(max=500))
    stock_quantity = fields.Int(required=False, validate=validate.Range(min=0))
    description = fields.Str(required=False, allow_none=True)

class StockUpdateSchema(Schema):
    stock_quantity = fields.Int(required=True, validate=validate.Range(min=0))

class CartItemCreateSchema(Schema):
    product_id = fields.Int(required=True)
    quantity = fields.Int(required=True, validate=validate.Range(min=1))

class CartItemUpdateSchema(Schema):
    quantity = fields.Int(required=True, validate=validate.Range(min=1))

class UserBasicSchema(Schema):
    id = fields.Int(dump_only=True)
    name = fields.Str()
    email = fields.Email()
    address = fields.Str(allow_none=True)
    balance = fields.Float()
    role = fields.Str()

class OrderItemSchema(Schema):
    id = fields.Int(dump_only=True)
    product_id = fields.Int()
    quantity = fields.Int()
    price_at_purchase = fields.Float()

class OrderSchema(Schema):
    id = fields.Int(dump_only=True)
    user_id = fields.Int()
    total_amount = fields.Float()
    created_at = fields.DateTime()
    status = fields.Str()
    items = fields.List(fields.Nested(OrderItemSchema))
