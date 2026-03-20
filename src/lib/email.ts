import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.RESEND_FROM_EMAIL || 'noreply@golfcharity.com';

export async function sendWelcomeEmail(email: string, name: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: 'Welcome to Golf Charity — Your journey starts here',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0a0a0a;color:#fff;padding:40px;border-radius:12px;">
        <h1 style="color:#10b981;font-size:28px;margin-bottom:8px;">Welcome, ${name}!</h1>
        <p style="color:#a1a1aa;font-size:16px;line-height:1.6;">
          You're now part of a community that plays golf and changes lives. 
          Enter your scores each month for a chance to win — and help a charity you love.
        </p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" 
           style="display:inline-block;background:#10b981;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:20px;">
          Go to Dashboard
        </a>
      </div>
    `,
  });
}

export async function sendDrawResultsEmail(
  email: string,
  name: string,
  winningNumbers: number[],
  userNumbers: number[],
  matchCount: number,
  prizeAmount: number
) {
  const isWinner = matchCount >= 3;
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: isWinner ? `🎉 You won £${prizeAmount.toFixed(2)}!` : 'Monthly draw results are in',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0a0a0a;color:#fff;padding:40px;border-radius:12px;">
        <h1 style="color:${isWinner ? '#10b981' : '#fff'};font-size:28px;">
          ${isWinner ? `Congratulations, ${name}!` : `Draw Results, ${name}`}
        </h1>
        <p style="color:#a1a1aa;">Winning numbers: <strong style="color:#fff;">${winningNumbers.join(' · ')}</strong></p>
        <p style="color:#a1a1aa;">Your numbers: <strong style="color:#fff;">${userNumbers.join(' · ')}</strong></p>
        ${isWinner ? `<p style="color:#10b981;font-size:20px;font-weight:700;">You matched ${matchCount} numbers — £${prizeAmount.toFixed(2)} prize!</p>` : ''}
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" 
           style="display:inline-block;background:#10b981;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:20px;">
          View Dashboard
        </a>
      </div>
    `,
  });
}

export async function sendWinnerVerificationEmail(email: string, name: string, prizeAmount: number) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: `Your prize of £${prizeAmount.toFixed(2)} has been verified`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0a0a0a;color:#fff;padding:40px;border-radius:12px;">
        <h1 style="color:#10b981;">Prize Verified ✓</h1>
        <p style="color:#a1a1aa;">Hi ${name}, your prize of <strong style="color:#fff;">£${prizeAmount.toFixed(2)}</strong> has been verified and payment is being processed.</p>
        <p style="color:#a1a1aa;">You'll receive your funds within 3–5 business days.</p>
      </div>
    `,
  });
}
