import { RotateCcw, Clock, CheckCircle, XCircle, Package, CreditCard } from "lucide-react";
import { brand } from "@/lib/brand";

export default function RefundPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-brand text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <RotateCcw className="w-10 h-10" />
            <h1 className="text-4xl md:text-5xl font-black">Refund Policy</h1>
          </div>
          <p className="text-lg text-white/90 max-w-2xl">
            Our refund and return policy ensures you can shop with confidence. Learn about our hassle-free return process.
          </p>
          <p className="text-sm text-white/70 mt-2">Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-lg max-w-none">

          {/* Return Eligibility */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-brand" />
              Return Eligibility
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              To be eligible for a return, your item must meet the following criteria:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2">
              <li>Item must be unused and in the same condition that you received it</li>
              <li>Item must be in the original packaging</li>
              <li>Return request must be made within 7 days of delivery</li>
              <li>Proof of purchase (order number or receipt) is required</li>
            </ul>
          </section>

          {/* Non-Returnable Items */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <XCircle className="w-6 h-6 text-brand" />
              Non-Returnable Items
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              The following items cannot be returned:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2">
              <li>Personal care items (hygiene reasons)</li>
              <li>Items marked as "Final Sale" or "Non-Returnable"</li>
              <li>Customized or personalized products</li>
              <li>Items damaged due to customer misuse or negligence</li>
              <li>Items without original tags or packaging</li>
            </ul>
          </section>

          {/* Return Process */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Package className="w-6 h-6 text-brand" />
              Return Process
            </h2>

            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center font-bold">1</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Contact Us</h3>
                  <p className="text-gray-600">Email {brand.supportEmail} or call {brand.phoneDisplay} to initiate a return request</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center font-bold">2</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Provide Details</h3>
                  <p className="text-gray-600">Share your order number, item details, and reason for return</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center font-bold">3</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Await Approval</h3>
                  <p className="text-gray-600">Our team will review your request and approve eligible returns within 24-48 hours</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center font-bold">4</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Ship the Item</h3>
                  <p className="text-gray-600">Pack the item securely and ship it to the address provided by our team</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center font-bold">5</div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Receive Refund</h3>
                  <p className="text-gray-600">Once received and inspected, your refund will be processed</p>
                </div>
              </div>
            </div>
          </section>

          {/* Refund Timeline */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-6 h-6 text-brand" />
              Refund Timeline
            </h2>

            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">COD Orders</h3>
                <p className="text-gray-600">
                  For Cash on Delivery orders, refunds will be processed via bank transfer or JazzCash/EasyPaisa within 7-10 business days after we receive and inspect the returned item.
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Digital Payment Orders</h3>
                <p className="text-gray-600">
                  For orders paid via JazzCash or EasyPaisa, refunds will be credited back to the original payment method within 5-7 business days after approval.
                </p>
              </div>
            </div>
          </section>

          {/* Return Shipping */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Return Shipping</h2>

            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-green-800 mb-2">Defective or Wrong Items</h3>
                <p className="text-green-700">
                  If you received a defective or incorrect item, we will cover the return shipping costs. Contact us immediately, and we'll arrange a pickup or provide a prepaid shipping label.
                </p>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-orange-800 mb-2">Change of Mind</h3>
                <p className="text-orange-700">
                  For returns due to change of mind or preference, the customer is responsible for return shipping costs. We recommend using a trackable shipping service.
                </p>
              </div>
            </div>
          </section>

          {/* Refund Methods */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-brand" />
              Refund Methods
            </h2>
            <ul className="list-disc list-inside text-gray-600 space-y-2">
              <li>Bank Transfer (for COD orders)</li>
              <li>JazzCash</li>
              <li>EasyPaisa</li>
              <li>Store Credit (additional 10% bonus value)</li>
            </ul>
            <p className="text-gray-600 leading-relaxed mt-4">
              You can choose your preferred refund method when initiating the return. Store credit comes with an extra 10% bonus value as a thank you for your continued business.
            </p>
          </section>

          {/* Exchanges */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Exchanges</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              We only replace items if they are defective or damaged. If you need to exchange an item for a different size or variant, please initiate a return for the original item and place a new order for the desired variant.
            </p>
            <p className="text-gray-600 leading-relaxed">
              For defective items, we will arrange a free replacement at no additional cost to you.
            </p>
          </section>

          {/* Contact Information */}
          <section className="bg-gradient-to-r from-brand to-brand-hover rounded-2xl p-8 shadow-lg text-white">
            <h2 className="text-2xl font-bold mb-4">Need Help?</h2>
            <p className="text-white/90 leading-relaxed mb-4">
              If you have any questions about our refund policy or need to initiate a return, our customer service team is here to help:
            </p>
            <div className="space-y-2 text-white/90">
              <p><strong>Email:</strong> {brand.supportEmail}</p>
              <p><strong>Phone:</strong> {brand.phoneDisplay}</p>
              <p><strong>WhatsApp:</strong> {brand.phoneDisplay}</p>
              <p><strong>Hours:</strong> Monday - Saturday, 9:00 AM - 6:00 PM</p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
