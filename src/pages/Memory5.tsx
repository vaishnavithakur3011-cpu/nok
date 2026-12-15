import { BIRTHDAY_LETTER, BIRTHDAY_TITLE } from '@/components/story/config';

export default function Memory5(): JSX.Element {
  return (
    <main className="story-shell">
      <section className="story-card !max-w-[680px] !px-[clamp(24px,6vw,64px)] !py-[clamp(28px,5vh,54px)]">
        <p className="story-kicker !mb-3">for you</p>
        <h1 className="!text-[clamp(2rem,7vw,4rem)]">{BIRTHDAY_TITLE}</h1>
        <p className="mt-6 text-[clamp(11px,2.8vw,17px)] leading-[1.45] text-[#a8415f]">{BIRTHDAY_LETTER}</p>
        <a className="story-back" href="/memory-4">
          back
        </a>
      </section>
    </main>
  );
}
