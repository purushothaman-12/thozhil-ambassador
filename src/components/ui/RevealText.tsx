'use client';

import * as React from 'react';
import { motion, useInView, Variants } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface RevealTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div';
  delay?: number;
  stagger?: number;
  by?: 'words' | 'chars';
  once?: boolean;
}

export function RevealText({
  text,
  className,
  as: Component = 'h1',
  delay = 0,
  stagger = 0.05,
  by = 'words',
  once = true,
}: RevealTextProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, margin: '-50px' });

  // Split into tokens
  const tokens = React.useMemo(() => {
    if (by === 'chars') {
      return Array.from(text);
    }
    return text.split(' ');
  }, [text, by]);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: delay,
        staggerChildren: stagger,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 24,
      filter: 'blur(4px)',
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        type: 'spring',
        damping: 20,
        stiffness: 120,
      },
    },
  };

  const MotionComponent = motion[Component] || motion.div;

  return (
    <MotionComponent
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={cn('inline-flex flex-wrap items-baseline', className)}
    >
      {tokens.map((token, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden pb-1"
          style={{ marginRight: by === 'words' ? '0.28em' : token === ' ' ? '0.25em' : '0' }}
        >
          <motion.span
            variants={itemVariants}
            className="inline-block will-change-transform"
          >
            {token === ' ' ? '\u00A0' : token}
          </motion.span>
        </span>
      ))}
    </MotionComponent>
  );
}
