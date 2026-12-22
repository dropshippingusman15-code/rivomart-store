import { FileText, Scale, AlertTriangle, ShoppingBag, UserCheck } from "lucide-react";
import { brand } from "@/lib/brand";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-brand text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-10 h-10" />
            <h1 className="text-4xl md:text-5xl font-black">Terms of Service</h1>
          </div>
          <p className="text-lg text-white/90 max-w-2xl">
            Please read these terms carefully before using {brand.name} services. By using our website, you agree to these terms.
          </p>
          <p className="text-sm text-white/70 mt-2">Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-lg max-w-none">

          {/* Agreement to Terms */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <UserCheck className="w-6 h-6 text-brand" />
              Agreement to Terms
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              By accessing or using {brand.name} website and services, you agree to be bound by these Terms of Service. If you disagree with any part of these terms, you may not access the service.
            </p>
            <p className="text-gray-600 leading-relaxed">
              These terms apply to all visitors, users, and others who access or use the service.
            </p>
          </section>

          {/* Account Responsibilities */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-brand" />
              Account Responsibilities
            </h2>

            <ul className="list-disc list-inside text-gray-600 space-y-3">
              <li>You are responsible for maintaining the confidentiality of your account credentials</li>
              <li>You are responsible for all activities that occur under your account</li>
              <li>You must notify us immediately of any unauthorized use of your account</li>
              <li>You may not use the service for any illegal or unauthorized purpose</li>
              <li>You must not transmit any worms or viruses or any code of a destructive nature</li>
            </ul>
          </section>

          {/* Products and Services */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Products and Services</h2>

            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Product Descriptions</h3>
                <p className="text-gray-600 leading-relaxed">
                  We attempt to be as accurate as possible. However, we do not warrant that product descriptions, colors, or other content are accurate, complete, reliable, current, or error-free.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Pricing</h3>
                <p className="text-gray-600 leading-relaxed">
                  Prices for our products are subject to change without notice. We reserve the right at any time to modify or discontinue the service without notice.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Product Availability</h3>
                <p className="text-gray-600 leading-relaxed">
                  We cannot guarantee that all products will be available at all times. Some products may be limited in quantity and subject to availability on a first-come, first-served basis.
                </p>
              </div>
            </div>
          </section>

          {/* Orders and Payment */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Orders and Payment</h2>

            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Order Acceptance</h3>
                <p className="text-gray-600 leading-relaxed">
                  We reserve the right to refuse or cancel any order for any reason at any time. You agree to provide current, complete, and accurate purchase and account information.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Payment Methods</h3>
                <p className="text-gray-600 leading-relaxed mb-2">
                  We accept the following payment methods:
                </p>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Cash on Delivery (COD)</li>
                  <li>JazzCash</li>
                  <li>EasyPaisa</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Billing</h3>
                <p className="text-gray-600 leading-relaxed">
                  For COD orders, payment is collected upon delivery. For digital payments, you agree to provide valid payment information and authorize us to charge your chosen payment method.
                </p>
              </div>
            </div>
          </section>

          {/* Returns and Refunds */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Returns and Refunds</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Our return and refund policy is outlined separately. Please refer to our Refund Policy page for detailed information about returns, exchanges, and refunds.
            </p>
            <p className="text-gray-600 leading-relaxed">
              By placing an order, you acknowledge that you have read and agree to our Refund Policy.
            </p>
          </section>

          {/* Intellectual Property */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Scale className="w-6 h-6 text-brand" />
              Intellectual Property
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              The content included on this site, such as text, graphics, logos, images, and software, is the property of {brand.name} or its content suppliers and is protected by copyright and other intellectual property laws.
            </p>
            <p className="text-gray-600 leading-relaxed">
              You may not use, reproduce, modify, or distribute any content from this site without our express written permission.
            </p>
          </section>

          {/* Limitation of Liability */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-brand" />
              Limitation of Liability
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              To the fullest extent permitted by law, {brand.name} shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.
            </p>
            <p className="text-gray-600 leading-relaxed">
              In no event shall {brand.name}'s total liability to you for all claims exceed the amount you paid to us for the specific product or service that gave rise to the claim.
            </p>
          </section>

          {/* Governing Law */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Governing Law</h2>
            <p className="text-gray-600 leading-relaxed">
              These Terms shall be governed by and construed in accordance with the laws of Pakistan, without regard to its conflict of law provisions. Any disputes arising under these terms shall be subject to the exclusive jurisdiction of the courts in {brand.location}.
            </p>
          </section>

          {/* Changes to Terms */}
          <section className="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Changes to Terms</h2>
            <p className="text-gray-600 leading-relaxed">
              We reserve the right to modify these terms at any time. We will notify users of any material changes by posting the new Terms of Service on this page. Your continued use of the service after such modifications constitutes your acceptance of the new terms.
            </p>
          </section>

          {/* Contact Information */}
          <section className="bg-gradient-to-r from-brand to-brand-hover rounded-2xl p-8 shadow-lg text-white">
            <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
            <p className="text-white/90 leading-relaxed mb-4">
              If you have any questions about these Terms of Service, please contact us:
            </p>
            <div className="space-y-2 text-white/90">
              <p><strong>Email:</strong> {brand.supportEmail}</p>
              <p><strong>Phone:</strong> {brand.phoneDisplay}</p>
              <p><strong>Address:</strong> {brand.location}</p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
