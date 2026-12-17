export default function PrivacyPolicyPage() {
  return (
    <div className="container py-12 max-w-3xl mx-auto px-4">
      <h1 className="text-4xl font-bold mb-6">Privacy Policy</h1>
      <div className="prose dark:prose-invert space-y-4">
        <p>Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        <p>
          At Anitale, we take your privacy seriously. This Privacy Policy outlines the types of personal information
          we collect, how it is used, and how we protect your data.
        </p>
        <h2 className="text-2xl font-bold mt-6">Information Collection</h2>
        <p>
          We may collect information you provide directly to us when you create an account, save a watchlist,
          submit live stream requests, or interact with community features. Local browser preferences such as your
          theme selection and watch-guide checklists are stored on your device.
        </p>
        <h2 className="text-2xl font-bold mt-6">Third-Party Partners &amp; Sponsorships</h2>
        <p>
          Anitale displays metadata from TMDB and regional OTT availability from JustWatch. Some outbound links or
          scheduled sponsor banners may include affiliate or partner tracking at no extra cost to you.
        </p>
        <h2 className="text-2xl font-bold mt-6">Contact Us</h2>
        <p>
          If you have any questions about this Privacy Policy, please contact us at privacy@anitale.com.
        </p>
      </div>
    </div>
  );
}
