from marshmallow import Schema, fields


class LocalizedTextSchema(Schema):
    en = fields.String(required=False, allow_none=True)
    kn = fields.String(required=False, allow_none=True)


class TourSeoSchema(Schema):
    title = fields.Nested(LocalizedTextSchema, required=False)
    description = fields.Nested(LocalizedTextSchema, required=False)
    ogImage = fields.String(required=False, allow_none=True)


class TourSchema(Schema):
    title = fields.String(required=True)
    slug = fields.String(required=True)
    category = fields.String(required=False)
    duration_days = fields.Integer(load_default=1)
    destination = fields.String(required=False)
    short_description = fields.String(required=False)
    price = fields.Float(required=False, allow_none=True, load_default=None)
    active = fields.Boolean(load_default=True)
    published = fields.Boolean(load_default=False)
    language = fields.String(load_default="en")
    seo = fields.Nested(TourSeoSchema, required=False, allow_none=True)
