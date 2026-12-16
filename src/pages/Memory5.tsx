import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import StandingGirl from '@/components/story/StandingGirl';
import {
  BIRTHDAY_LETTER,
  BIRTHDAY_SIGN_OFF,
  BIRTHDAY_SPECIAL_LETTER,
  BIRTHDAY_TITLE,
} from '@/components/story/config';

export default function Memory5(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <main className="story-shell">
      <AnimatePresence mode="wait" initial={false}>
        {!isOpen ? (
          <motion.section
            key="gift"
            className="story-card !max-w-[560px] !px-[clamp(24px,7vw,64px)] !py-[clamp(28px,5vh,54px)]"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -18 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
          >
            <p className="story-kicker !mb-3">for you</p>
            <h1 className="!text-[clamp(2rem,7vw,4rem)]">{BIRTHDAY_TITLE}</h1>
            <motion.button
              type="button"
              className="mt-8 flex min-h-[56px] w-full flex-col items-center justify-center rounded-[28px] bg-transparent px-4 py-2 text-[#a8415f] outline-none ring-[#fff9fb]/70 focus-visible:ring-4"
              onClick={(): void => setIsOpen(true)}
              whileTap={{ scale: 0.97 }}
              aria-label="Open this to unlock a special letter"
            >
              <motion.div
                className="relative h-32 w-44"
                whileHover={{ y: -5, rotate: -1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              >
                <div className="absolute bottom-0 left-1/2 h-24 w-40 -translate-x-1/2 rounded-b-[18px] bg-gradient-to-br from-[#f58eae] to-[#d96b90] shadow-[0_16px_28px_rgba(184,70,112,0.25)]" />
                <div className="absolute bottom-0 left-1/2 h-24 w-5 -translate-x-1/2 bg-[#fff1c7]/75" />
                <div className="absolute left-1/2 top-3 h-8 w-44 -translate-x-1/2 rounded-[12px] bg-gradient-to-r from-[#ffb8cf] to-[#ed80a4] shadow-[0_8px_18px_rgba(184,70,112,0.22)]" />
                <div className="absolute left-1/2 top-0 h-32 w-5 -translate-x-1/2 bg-[#fff1c7]/80" />
                <div className="absolute left-1/2 top-0 h-6 w-12 -translate-x-[19px] -rotate-[24deg] rounded-full border-[5px] border-[#f58eae] bg-transparent" />
                <div className="absolute left-1/2 top-0 h-6 w-12 translate-x-[-29px] rotate-[24deg] rounded-full border-[5px] border-[#e46f98] bg-transparent" />
              </motion.div>
              <span className="mt-2 text-[clamp(15px,2.6vw,20px)] font-medium">open this to unlock a special letter</span>
            </motion.button>
            <a className="story-back" href="/memory-4">
              back
            </a>
          </motion.section>
        ) : (
          <motion.section
            key="letter"
            className="relative"
            initial={{ opacity: 0, y: 28, scale: 0.92, rotateX: 8 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="story-card !max-w-[680px] !px-[clamp(24px,6vw,64px)] !py-[clamp(24px,4vh,48px)]">
              <p className="story-kicker !mb-3">a special letter</p>
              <h1 className="!text-[clamp(2rem,7vw,4rem)]">{BIRTHDAY_TITLE}</h1>
              <div className="mt-5 space-y-4 text-[clamp(10px,2.5vw,16px)] leading-[1.4] text-[#a8415f]">
                <p>{BIRTHDAY_LETTER}</p>
                <p>{BIRTHDAY_SPECIAL_LETTER}</p>
                <p className="pt-1 text-left">{BIRTHDAY_SIGN_OFF}</p>
              </div>
              <a className="story-back" href="/memory-4">
                back
              </a>
            </div>
            <motion.div
              className="absolute bottom-0 left-1 h-[84px] md:left-auto md:right-full md:mr-3 md:h-[clamp(180px,30vh,280px)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5, ease: 'easeOut' }}
            >
              <StandingGirl className="h-full" />
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
