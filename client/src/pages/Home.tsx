import {
  PremiumHero,
  PremiumStats,
  PremiumFeatures,
  PremiumHowItWorks,
  PremiumDemo,
  PremiumCTA,
} from '../components/premium';

export function Home() {
  return (
    <div className="w-full bg-black">
      <PremiumHero />
      <PremiumStats />
      <PremiumFeatures />
      <PremiumHowItWorks />
      <PremiumDemo />
      <PremiumCTA />
    </div>
  );
} 