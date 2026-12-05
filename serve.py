import os
import json
from flask import Flask, jsonify, request, send_from_directory
import stripe


app = Flask(
    __name__,
    static_folder=".",
    static_url_path=""
)


CATALOG = {
    "unbranded": {
        "name": "Rizz Magnet — Unbranded",
        "amount": 4990,
    },

    "personalised": {
        "name": "Rizz Magnet — Personalised",
        "amount": 6990,
    },
}


@app.route("/")
def index():
    return send_from_directory(
        ".",
        "index.html"
    )


@app.route("/api/config")
def payment_config():

    return jsonify({
        "publishableKey":
            os.environ.get(
                "STRIPE_PUBLISHABLE_KEY",
                ""
            )
    })


@app.route(
    "/api/create-checkout-session",
    methods=["POST"]
)
def create_checkout_session():

    secret_key =
        os.environ.get(
            "STRIPE_SECRET_KEY"
        )

    if not secret_key:

        return jsonify({
            "error":
                "BarberWorld payment account is not configured."
        }), 503


    payload =
        request.get_json(
            silent=True
        ) or {}


    incoming =
        payload.get(
            "items",
            []
        )


    if (
        not isinstance(incoming, list)
        or not incoming
        or len(incoming) > 25
    ):

        return jsonify({
            "error":
                "Invalid basket."
        }), 400


    line_items = []

    order_notes = []


    for item in incoming:

        product_id =
            str(
                item.get(
                    "productId",
                    ""
                )
            )


        product =
            CATALOG.get(
                product_id
            )


        if not product:

            return jsonify({
                "error":
                    "Invalid product."
            }), 400


        try:
            quantity =
                int(
                    item.get(
                        "quantity",
                        1
                    )
                )
        except:
            quantity = 1


        quantity =
            max(
                1,
                min(
                    quantity,
                    10
                )
            )


        description = None


        if product_id == "personalised":

            personalisation =
                str(
                    item.get(
                        "personalisation",
                        ""
                    )
                ).strip().upper()[:18]


            if (
                not personalisation
                or personalisation == "YOUR BARBER"
            ):

                return jsonify({
                    "error":
                        "Please enter the personalisation name."
                }), 400


            description =
                f"Personalisation: {personalisation}"


            order_notes.append(
                personalisation
            )


        product_data = {
            "name":
                product["name"]
        }


        if description:

            product_data[
                "description"
            ] = description


        line_items.append({
            "price_data": {
                "currency":
                    "gbp",

                "unit_amount":
                    product["amount"],

                "product_data":
                    product_data,
            },

            "quantity":
                quantity,
        })


    try:

        shipping_pence =
            int(
                os.environ.get(
                    "RIZZ_SHIPPING_PENCE",
                    "0"
                )
            )

    except:

        shipping_pence = 0


    public_url =
        os.environ.get(
            "PUBLIC_URL",
            ""
        ).rstrip("/")


    if not public_url:

        public_url =
            request.host_url.rstrip(
                "/"
            )


    client =
        stripe.StripeClient(
            secret_key
        )


    try:

        session =
            client.v1.checkout.sessions.create(
                params={

                    "ui_mode":
                        "embedded_page",

                    "mode":
                        "payment",

                    "submit_type":
                        "pay",

                    "billing_address_collection":
                        "auto",

                    "shipping_address_collection": {
                        "allowed_countries": [
                            "GB"
                        ]
                    },

                    "shipping_options": [
                        {
                            "shipping_rate_data": {
                                "type":
                                    "fixed_amount",

                                "fixed_amount": {
                                    "amount":
                                        max(
                                            shipping_pence,
                                            0
                                        ),

                                    "currency":
                                        "gbp",
                                },

                                "display_name":
                                    "UK delivery",
                            }
                        }
                    ],

                    "line_items":
                        line_items,

                    "customer_creation":
                        "always",

                    "metadata": {
                        "merchant":
                            "BarberWorld UK Ltd",

                        "source":
                            "rizz-magnet-web",

                        "personalisation":
                            " | ".join(
                                order_notes
                            )[:450]
                    },

                    "return_url":
                        public_url
                        + "/payment-success.html"
                        + "?session_id={CHECKOUT_SESSION_ID}",
                }
            )


        return jsonify({
            "clientSecret":
                session.client_secret
        })


    except Exception as exc:

        print(
            "Stripe checkout error:",
            repr(exc)
        )

        return jsonify({
            "error":
                "Secure checkout could not be started."
        }), 500


@app.route(
    "/api/session-status"
)
def session_status():

    secret_key =
        os.environ.get(
            "STRIPE_SECRET_KEY"
        )


    if not secret_key:

        return jsonify({
            "error":
                "Payments are not configured."
        }), 503


    session_id =
        request.args.get(
            "session_id",
            ""
        )


    if not session_id:

        return jsonify({
            "error":
                "Missing session."
        }), 400


    try:

        client =
            stripe.StripeClient(
                secret_key
            )


        session =
            client.v1.checkout.sessions.retrieve(
                session_id
            )


        customer_email = ""


        try:

            customer_email =
                session.customer_details.email or ""

        except:

            pass


        return jsonify({
            "status":
                session.status,

            "customerEmail":
                customer_email,
        })


    except Exception:

        return jsonify({
            "error":
                "Unable to retrieve payment."
        }), 400


if __name__ == "__main__":

    port =
        int(
            os.environ.get(
                "PORT",
                "8080"
            )
        )


    print(
        f"Rizz Magnet running on port {port}"
    )


    app.run(
        host="0.0.0.0",
        port=port
    )
