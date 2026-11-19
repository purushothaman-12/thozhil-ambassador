'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  Building2,
  CheckCircle2,
  Sparkles,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RevealText } from '@/components/ui/RevealText';

export default function ContactPage() {
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    phone: '',
    college: '',
    role: 'Student Leader',
    subject: '',
    message: '',
  });

  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMsg('Please complete all required fields (Name, Email, Message).');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    // Simulate API dispatch / support ticket creation
    await new Promise((r) => setTimeout(r, 800));
    setSubmitting(false);
    setSubmitted(true);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO HEADER */}
      <section className="bg-gradient-to-b from-[#E6F4FB]/60 via-white to-white py-16 md:py-20 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="primary" size="md" className="mb-4">
            Connect With Us
          </Badge>
          <RevealText
            text="Campus Coordination & Support Desk"
            as="h1"
            className="font-display text-4xl sm:text-5xl font-bold text-[#0B3C5D] max-w-3xl mx-auto tracking-tight leading-tight"
          />
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Have questions about institutional MoUs, bringing Thozhil to your college, task evaluations,
            or certificate verifications? Our university desk is here to assist.
          </p>
        </div>
      </section>

      {/* 2. MAIN CONTACT CONTENT */}
      <section className="py-16 bg-white flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Column: Direct Channels & Address */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-3">
                <Badge variant="secondary" size="sm">Reach Us Directly</Badge>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
                  Campus Support Channels
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  We maintain dedicated support lines for campus ambassador inquiries, institutional partnerships, and technical verification assistance.
                </p>
              </div>

              <div className="space-y-4">
                <Card hoverEffect className="p-5 border-slate-200 bg-slate-50/50">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#E6F4FB] text-[#0A5C8F] flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Email Inquiries</h4>
                      <p className="text-sm font-semibold text-[#0B3C5D] mt-0.5">campus@thozhil.org</p>
                      <p className="text-xs text-slate-500">General & Institutional queries: support@thozhil.org</p>
                    </div>
                  </div>
                </Card>

                <Card hoverEffect className="p-5 border-slate-200 bg-slate-50/50">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#F5B700] flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Coordination Hotline</h4>
                      <p className="text-sm font-semibold text-[#0B3C5D] mt-0.5">+91 (044) 4850-2910</p>
                      <p className="text-xs text-slate-500">Monday through Friday, 9:00 AM – 6:00 PM IST</p>
                    </div>
                  </div>
                </Card>

                <Card hoverEffect className="p-5 border-slate-200 bg-slate-50/50">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#1B7F4B] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Headquarters</h4>
                      <p className="text-sm font-semibold text-[#0B3C5D] mt-0.5">
                        Thozhil Foundation & Technology Hub
                      </p>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        IIT Madras Research Park, Taramani, Chennai, Tamil Nadu 600113, India
                      </p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Online Community Box */}
              <div className="p-6 rounded-xl bg-gradient-to-br from-[#0B3C5D] to-[#0A5C8F] text-white">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-200 mb-2">
                  <MessageSquare className="w-4 h-4" />
                  <span>Real-Time Ambassador Community</span>
                </div>
                <h4 className="font-display text-lg font-bold">Join the Official Discord / Telegram</h4>
                <p className="text-xs text-sky-100 mt-1 mb-4 leading-relaxed">
                  Connect with over 4,000 collegiate ambassadors, share event ideas, and get instant peer support.
                </p>
                <Link href="/login">
                  <Button size="sm" className="bg-[#F5B700] hover:bg-[#dfa700] text-slate-950 font-bold text-xs">
                    Access Community Channels
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Column: Interactive Form */}
            <div className="lg:col-span-7">
              <Card className="p-8 border-slate-200 shadow-sm bg-white">
                <div className="mb-6">
                  <h3 className="font-display text-2xl font-bold text-[#0B3C5D]">
                    Send a Message to the Campus Desk
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Fill out the form below and our university coordination team will reply within 24 hours.
                  </p>
                </div>

                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-8 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-4"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#1B7F4B] text-white flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h4 className="font-display text-xl font-bold text-slate-800">
                      Message Dispatched Successfully
                    </h4>
                    <p className="text-sm text-slate-600 max-w-md mx-auto">
                      Thank you, {formData.name}. Your enquiry has been routed to our campus partnerships division.
                      A coordinator will email you at <strong className="text-slate-900">{formData.email}</strong> shortly.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          name: '',
                          email: '',
                          phone: '',
                          college: '',
                          role: 'Student Leader',
                          subject: '',
                          message: '',
                        });
                      }}
                    >
                      Submit Another Enquiry
                    </Button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {errorMsg && (
                      <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#B42318] font-medium">
                        {errorMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="e.g. Priya Sharma"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="priya@college.edu"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Your Role
                        </label>
                        <select
                          value={formData.role}
                          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                        >
                          <option value="Student Leader">Student / Aspiring Ambassador</option>
                          <option value="Current Ambassador">Current Ambassador</option>
                          <option value="Faculty / Placement Officer">Faculty / Placement Officer</option>
                          <option value="Corporate / Hiring Partner">Corporate / Hiring Partner</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        College / Institution Name
                      </label>
                      <input
                        type="text"
                        value={formData.college}
                        onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                        placeholder="e.g. PSG College of Technology"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Subject
                      </label>
                      <input
                        type="text"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="e.g. Hosting a campus hackathon / MoU partnership"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Message *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Tell us about your campus, questions, or proposed collaboration..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                      />
                    </div>

                    <Button
                      type="submit"
                      size="md"
                      className="w-full bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white font-medium py-3"
                      isLoading={submitting}
                      loadingText="Dispatching Message..."
                      rightIcon={<Send className="w-4 h-4" />}
                    >
                      Send Message to Campus Desk
                    </Button>
                  </form>
                )}
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
