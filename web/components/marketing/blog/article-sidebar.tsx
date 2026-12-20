import { cn } from '@/lib/utils';
import { SUMMARIZE_WITH_AI } from '@/components/marketing/landing/content';
import { MARKS } from '@/components/marketing/summarize-with-ai';

/*
 * The right-hand rail beside an article: a call-booking box, and one button per
 * AI assistant that opens it with a question about Zliptal already filled in.
 * On wide screens the rail stays in view as the article scrolls (the page makes
 * the column sticky); on narrow screens it sits under the article.
 */

const BOOK_A_CALL_URL = 'https://cal.com/dsayandeep/zliptal';

const buttonRing = 'outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400 focus-visible:ring-offset-2';

export function BookACallCard() {
  return (
    <section aria-labelledby="book-a-call" className="rounded-[15px] bg-lp-blue-50 p-6">
      <h2 id="book-a-call" className="font-manrope text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-black">
        Looking for a 7 day free trial?
      </h2>
      <a
        href={BOOK_A_CALL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'mt-4 inline-flex w-full items-center justify-center rounded-[40px] bg-lp-blue-500 px-5 py-3 font-manrope text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-lp-blue-600',
          buttonRing,
        )}
      >
        Book a call
      </a>
    </section>
  );
}

export function AskAiCard() {
  const prompt = encodeURIComponent(SUMMARIZE_WITH_AI.prompt);
  return (
    <section aria-labelledby="ask-ai-about-zliptal" className="rounded-[15px] border border-lp-gray-150 bg-white p-6">
      <h2 id="ask-ai-about-zliptal" className="font-manrope text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-black">
        Ask AI about Zliptal
      </h2>
      <p className="mt-2 text-[15px] leading-6 text-lp-gray-600">Get an instant rundown from your AI of choice.</p>
      <ul className="mt-4 flex list-none flex-col gap-2.5 p-0">
        {SUMMARIZE_WITH_AI.assistants.map(({ name, url }) => (
          <li key={name}>
            <a
              href={url + prompt}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ask ${name} about Zliptal (opens in a new tab)`}
              className={cn(
                'flex w-full items-center gap-3 rounded-[10px] border border-lp-gray-150 bg-white px-4 py-3 font-inter text-[15px] font-medium text-black transition-colors duration-300 hover:border-lp-gray-300 hover:bg-lp-gray-50',
                buttonRing,
              )}
            >
              <svg viewBox="0 0 24 24" aria-hidden className="size-5 shrink-0 fill-current text-lp-gray-800">
                <path d={MARKS[name]} />
              </svg>
              {name}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
