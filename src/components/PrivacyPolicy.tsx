import React from 'react';
import { Shield, Mail, Globe, Clock, CheckCircle, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function PrivacyPolicy() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-3xl mx-auto bg-brand-card border border-brand-border rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl"
      id="privacy-policy-view"
    >
      <div className="border-b border-brand-border pb-4 text-center sm:text-left">
        <h1 className="text-2xl font-extrabold text-white flex items-center justify-center sm:justify-start gap-2">
          <Shield className="w-6 h-6 text-brand-red" />
          Privacy Policy
        </h1>
        <div className="text-[11px] text-gray-500 font-semibold uppercase mt-1">সর্বশেষ আপডেট: ২০২৫-২০২৬</div>
      </div>

      <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-light">
        Prank Bazar Entertainment (<strong>"আমরা"</strong>, <strong>"আমাদের"</strong>) আপনার গোপনীয়তাকে সম্মান করে। এই নীতিটি আমাদের সাইট ব্যবহারের সময় আপনার বিভিন্ন তথ্য সংগ্রহ, ব্যবহার এবং সুরক্ষার রূপরেখা ব্যাখ্যা করে।
      </p>

      {/* SEC 1 */}
      <div className="space-y-2">
        <h2 className="text-sm sm:text-md font-bold text-brand-red flex items-center gap-1.5">
          <Globe className="w-4 h-4" />
          ১. তথ্য সংগ্রহ ও ব্যবহার
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed font-light">
          আমরা কোনো ব্যক্তিগত সনাক্তকারী তথ্য সরাসরি সংগ্রহ করি না যদি না আপনি স্বেচ্ছায় আমাদের সাথে যোগাযোগ করেন। তবে সাইটে সংযোগ উন্নত করতে এবং ট্রাফিক বিশ্লেষণে কিছু সাধারণ বেনামী তথ্য সংগৃহীত হতে পারে:
        </p>
        <ul className="list-disc pl-6 text-xs text-gray-400 space-y-1 font-light">
          <li>ব্রাউজার বিবরণ এবং ডিভাইসের ধরণ</li>
          <li>পেজ ভিউ এবং ভিজিট করার সময়কাল</li>
          <li>আইপি এড্রেস (বেনামী ও ভৌগলিক অঞ্চলভিত্তিক)</li>
          <li>কুকিজ এবং সেশন সংরক্ষণ ডাটা</li>
        </ul>
      </div>

      {/* SEC 2 */}
      <div className="space-y-2">
        <h2 className="text-sm sm:text-md font-bold text-brand-red flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" />
          ২. বিজ্ঞাপন এবং Adsterra Network
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed font-light">
          আমাদের সেবা এবং ব্যান্ডউইথ খরচ সচল রাখতে বা টিকিয়ে রাখতে আমরা তৃতীয় পক্ষের বিজ্ঞাপন নেটওয়ার্ক (যেমন Adsterra) ব্যবহার করে থাকি। এরা তাদের স্বয়ংক্রিয় অ্যালগরিদমের মাধ্যমে আপনার ব্রাউজার ট্র্যাফিকের উপর ভিত্তি করে সামঞ্জস্যপূর্ণ বিজ্ঞাপন দেখাতে পারে যা কুকিজ ব্যবহারের দাবি রাখে।
        </p>
      </div>

      {/* SEC 3 */}
      <div className="space-y-2">
        <h2 className="text-sm sm:text-md font-bold text-brand-red flex items-center gap-1.5">
          <Clock className="w-4 h-4" />
          ৩. কুকিজ নির্বাচন
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed font-light">
          সাইটের লোডিং স্পিড এবং ইউজার ইন্টারফেস আগের অবস্থায় রাখতে আমরা লোকাল কুকিজ বা ব্রাউজার মেমোরি ব্যবহার করি। আপনি চাইলে আপনার ব্রাউজার সেটিং থেকে যেকোনো সময় কুকিজ ব্লক করতে পারেন।
        </p>
      </div>

      {/* SEC 4 */}
      <div className="space-y-2">
        <h2 className="text-sm sm:text-md font-bold text-brand-red flex items-center gap-1.5">
          <CheckCircle className="w-4 h-4" />
          ৪. শিশুদের গোপনীয়তা
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed font-light">
          প্র্যাঙ্ক বাজার এন্টারটেইনমেন্ট-এ প্রদর্শিত সকল নাটক ও ওয়েব সিরিজ সাধারণ পারিবারিক বিনোদন ও হাস্যরসাত্মক কাহিনীনির্ভর। এখানে কোনো বয়ঃসন্ধি বা নিষিদ্ধ কন্টেন্ট প্রদর্শিত হয় না। সকল বয়সের দর্শক নিরাপদে আমাদের ড্রামাগুলো উপভোগ করতে পারেন।
        </p>
      </div>

      {/* SEC 5 */}
      <div className="pt-4 border-t border-brand-border flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500 gap-2 font-medium">
        <span>© ২০২৫-২০২৬ Prank Bazar Entertainment</span>
        <span className="flex items-center gap-1">
          <Mail className="w-4.5 h-4.5 text-brand-red inline-block" />
          যোগাযোগ: <a href="mailto:contact@prankbazar.com" className="text-brand-red hover:underline">contact@prankbazar.com</a>
        </span>
      </div>

    </motion.div>
  );
}
