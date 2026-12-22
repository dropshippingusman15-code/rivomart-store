import { Truck, Clock, MapPin, Package, Shield, CheckCircle, Tag } from "lucide-react";
import { brand } from "@/lib/brand";

export default function ShippingPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-brand text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <Truck className="w-10 h-10" />
            <h1 className="text-4xl md:text-5xl font-black">Shipping Policy</h1>
          </div>
          <p className="text-lg text-white/90 max-w-2xl">
            Fast and reliable delivery across Pakistan. Learn about our shipping options, delivery times, and order tracking.
          </p>
          <p className="text-sm text-white/70 mt-2">Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-lg max-w-none">

          {/* Shipping Overview */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Package className="w-6 h-6 text-brand" />
              Shipping Overview
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              {brand.name} offers reliable shipping services across Pakistan. We partner with trusted courier services to ensure your orders reach you safely and on time. Shipping charges are calculated on an item-by-item basis.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-semibold flex items-center gap-2 mb-1">
                  <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  Free Shipping Products
                </p>
                <p className="text-green-700 text-sm">
                  Many products on our store include <strong>Free Delivery</strong> — clearly marked with the 🔥 Free Delivery badge on the product page. No shipping charges apply for these items regardless of order value.
                </p>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-orange-800 font-semibold flex items-center gap-2 mb-1">
                  <Tag className="w-5 h-5 flex-shrink-0" />
                  Standard Shipping Products
                </p>
                <p className="text-orange-700 text-sm">
                  Products without the free delivery badge have individual shipping charges. These fees are calculated based on the specific product type, size, weight, and your delivery address.
                </p>
              </div>
            </div>
          </section>

          {/* Product-Based Shipping Identification */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              How is Shipping Calculated?
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Instead of a flat rate, shipping costs are tailored directly to the specific items in your cart:
            </p>
            <ul className="space-y-3 text-gray-600">
              <li className="flex items-start gap-3">
                <span className="text-green-500 font-bold mt-0.5">✓</span>
                <span>Products displaying the <strong>🔥 Free Delivery &amp; COD</strong> badge on the product page ship completely free.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-500 font-bold mt-0.5">✓</span>
                <span>If an item does not have the badge, its specific shipping fee will be clearly displayed on its product page or dynamically calculated during checkout.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-orange-500 font-bold mt-0.5">!</span>
                <span>If you mix both Free Shipping and paid shipping items in a single order, you will only be charged shipping fees for the specific items that require it.</span>
              </li>
            </ul>
            <div className="mt-5 bg-brand/5 border border-brand/20 rounded-lg p-4">
              <p className="text-brand font-semibold text-sm">
                💡 Tip: Check your final order summary during checkout to view the exact compiled shipping fees for your selected items before placing the order.
              </p>
            </div>
          </section>

          {/* Delivery Areas */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="w-6 h-6 text-brand" />
              Delivery Areas &amp; Timelines
            </h2>

            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Major Cities</h3>
                <p className="text-gray-600 mb-2">Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta</p>
                <p className="text-sm text-gray-500">Delivery: 2-3 business days</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Other Cities</h3>
                <p className="text-gray-600 mb-2">All other cities and towns across Pakistan</p>
                <p className="text-sm text-gray-500">Delivery: 3-5 business days</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Remote Areas</h3>
                <p className="text-gray-600 mb-2">Northern areas, Balochistan, and remote regions</p>
                <p className="text-sm text-gray-500">Delivery: 5-7 business days</p>
              </div>
            </div>
          </section>

          {/* Delivery Timeline */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-6 h-6 text-brand" />
              Delivery Process
            </h2>

            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center font-bold">1</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Order Processing</h3>
                  <p className="text-gray-600">Orders are processed within 24 hours on business days</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center font-bold">2</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Order Dispatch</h3>
                  <p className="text-gray-600">Orders are handed over to courier partner within 1-2 business days</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center font-bold">3</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Transit Time</h3>
                  <p className="text-gray-600">2-5 business days depending on your location</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center font-bold">4</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Delivery Attempt</h3>
                  <p className="text-gray-600">Courier will attempt delivery at your provided address</p>
                </div>
              </div>
            </div>

            <div className="mt-6 bg-orange-50 border border-orange-200 rounded-lg p-4">
              <p className="text-orange-800 text-sm">
                <strong>Note:</strong> Delivery times may be extended during peak seasons, holidays, or unforeseen circumstances like weather conditions.
              </p>
            </div>
          </section>

          {/* Order Tracking */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Tracking</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Once your order is dispatched, you will receive a confirmation email/SMS with your tracking number. You can track your order using:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2">
              <li>Our website's order tracking page</li>
              <li>Courier partner's website (Leopards, TCS, or Pakistan Post)</li>
              <li>WhatsApp support at {brand.phoneDisplay}</li>
            </ul>
          </section>

          {/* Cash on Delivery */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Shield className="w-6 h-6 text-brand" />
              Cash on Delivery (COD)
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              We offer Cash on Delivery as a payment option for your convenience. Here's what you need to know:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2">
              <li>COD is available across Pakistan</li>
              <li>Additional COD fee: Rs. 50 per order</li>
              <li>Please ensure someone is available at the delivery address to receive and pay for the order</li>
              <li>Cash should be ready before the courier arrives</li>
              <li>If no one is available, the courier will retry delivery the next day</li>
            </ul>
          </section>

          {/* Delivery Instructions */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Delivery Instructions</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              To ensure smooth delivery, please:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2">
              <li>Provide complete and accurate address with landmark</li>
              <li>Include a working phone number for courier contact</li>
              <li>Ensure someone is available at the delivery address</li>
              <li>Inform us in advance if address needs to be changed</li>
              <li>Check your order upon delivery before the courier leaves</li>
            </ul>
          </section>

          {/* Failed Deliveries */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Failed Deliveries</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              If delivery fails due to any of the following reasons:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2">
              <li>No one available at the delivery address</li>
              <li>Incorrect or incomplete address</li>
              <li>Refusal to accept the order</li>
              <li>Phone number not reachable</li>
            </ul>
            <p className="text-gray-600 leading-relaxed mt-4">
              The order will be returned to our warehouse. You may request redelivery by paying shipping charges again, or the order will be cancelled and refunded (minus any applicable shipping costs).
            </p>
          </section>

          {/* Damaged or Lost Shipments */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Damaged or Lost Shipments</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              In the rare event that your order arrives damaged or is lost in transit:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2">
              <li>Report the issue within 48 hours of delivery or expected delivery date</li>
              <li>Provide photos of damaged packaging/products</li>
              <li>We will arrange a free replacement or full refund</li>
              <li>No additional cost will be charged to you</li>
            </ul>
          </section>

          {/* Contact Information */}
          <section className="bg-gradient-to-r from-brand to-brand-hover rounded-2xl p-8 shadow-lg text-white">
            <h2 className="text-2xl font-bold mb-4">Shipping Questions?</h2>
            <p className="text-white/90 leading-relaxed mb-4">
              If you have any questions about shipping or need help with your order, our team is here to assist you:
            </p>
            <div className="space-y-2 text-white/90">
              <p><strong>WhatsApp:</strong> {brand.phoneDisplay}</p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}