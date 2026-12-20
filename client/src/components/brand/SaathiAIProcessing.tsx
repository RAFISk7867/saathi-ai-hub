import { motion, AnimatePresence } from 'framer-motion';
import { SaathiLogoMark } from './SaathiLogo';
import { cn } from '../../lib/utils';

export type SaathiProcessingVariant =
  | 'fullscreen'
  | 'modal'
  | 'inline'
  | 'chat'
  | 'button'
  | 'dashboard';

interface SaathiAIProcessingProps {
  isLoading: boolean;
  variant?: SaathiProcessingVariant;
  message?: string;
  subMessage?: string;
  className?: string;
}

function RotatingLogoCore({ size = 56, ringSize = 96 }: { size?: number; ringSize?: number }) {
  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: ringSize, height: ringSize }}
      aria-hidden="true"
    >
      {/* Breathing aurora glow (emerald + cyan + indigo) */}
      <motion.div
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-teal-400/35 via-aurora/30 to-accentblue/35 blur-xl"
        animate={{ scale: [0.9, 1.18, 0.9], opacity: [0.45, 0.85, 0.45] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Outer clockwise dashed orbital ring */}
      <motion.div
        className="absolute inset-0 rounded-full border-2 border-dashed border-teal-400/70"
        animate={{ rotate: 360 }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'linear' }}
      />
      {/* Secondary counter-clockwise aurora orbital ring with glowing particles */}
      <motion.div
        className="absolute inset-2 rounded-full border border-accentblue/55"
        animate={{ rotate: -360 }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'linear' }}
      >
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-teal-300 shadow-glow" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-accentblue shadow-glow-blue" />
        <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-aurora" />
      </motion.div>
      {/* Subtle inner ripple pulse */}
      <motion.div
        className="absolute inset-4 rounded-full border border-white/50"
        animate={{ scale: [0.85, 1.25], opacity: [0.7, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
      />
      {/* Signature clockwise rotating Saathi Logo (3.8s smooth loop) */}
      <motion.div
        className="relative z-10 flex items-center justify-center drop-shadow-lg saathi-motion-spin"
        animate={{ rotate: 360 }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'linear' }}
      >
        <SaathiLogoMark size={size} />
      </motion.div>
    </div>
  );
}

/**
 * SaathiAIProcessing — Signature rotating brand animation tied directly to real AI request state.
 * Supports 6 variants: fullscreen, modal, inline, chat, button, dashboard.
 */
export function SaathiAIProcessing({
  isLoading,
  variant = 'inline',
  message = 'Saathi is preparing your healthcare guidance...',
  subMessage = 'Analyzing safely with responsible AI checks',
  className,
}: SaathiAIProcessingProps) {
  if (variant === 'button') {
    if (!isLoading) return null;
    return (
      <motion.span
        className={cn('inline-flex items-center justify-center saathi-motion-spin', className)}
        animate={{ rotate: 360 }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
        aria-label={message}
      >
        <SaathiLogoMark size={18} />
      </motion.span>
    );
  }

  return (
    <AnimatePresence>
      {isLoading && (
        <>
          {variant === 'fullscreen' && (
            <motion.div
              key="saathi-fullscreen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={cn(
                'fixed inset-0 z-50 flex flex-col items-center justify-center bg-navy-900/80 backdrop-blur-md p-6',
                className
              )}
              role="status"
              aria-live="polite"
            >
              <RotatingLogoCore size={76} ringSize={138} />
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 text-lg font-display font-bold text-white text-center"
              >
                {message}
              </motion.p>
              <p className="mt-1.5 text-sm text-teal-200/90 text-center max-w-md">{subMessage}</p>
            </motion.div>
          )}

          {variant === 'modal' && (
            <motion.div
              key="saathi-modal"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className={cn(
                'fixed inset-0 z-50 flex items-center justify-center bg-navy-900/55 backdrop-blur-sm p-4',
                className
              )}
              role="status"
              aria-live="polite"
            >
              <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 px-8 py-10 flex flex-col items-center text-center max-w-sm w-full">
                <RotatingLogoCore size={64} ringSize={118} />
                <h3 className="mt-5 font-display font-bold text-navy text-lg">{message}</h3>
                <p className="mt-1.5 text-sm text-neutralgray">{subMessage}</p>
              </div>
            </motion.div>
          )}

          {variant === 'inline' && (
            <motion.div
              key="saathi-inline"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={cn(
                'rounded-3xl border border-indigo-100/80 bg-gradient-to-br from-white via-mint/25 to-skysoft/55 p-8 flex flex-col items-center justify-center text-center shadow-card',
                className
              )}
              role="status"
              aria-live="polite"
            >
              <RotatingLogoCore size={56} ringSize={106} />
              <p className="mt-4 font-display font-bold text-navy text-base">{message}</p>
              <p className="mt-1 text-xs text-neutralgray">{subMessage}</p>
            </motion.div>
          )}

          {variant === 'chat' && (
            <motion.div
              key="saathi-chat"
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className={cn(
                'inline-flex items-center gap-3 rounded-2xl bg-white border border-indigo-100 shadow-soft px-4 py-2.5',
                className
              )}
              role="status"
              aria-live="polite"
            >
              <RotatingLogoCore size={24} ringSize={42} />
              <span className="text-sm font-medium text-navy">{message}</span>
            </motion.div>
          )}

          {variant === 'dashboard' && (
            <motion.div
              key="saathi-dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={cn(
                'rounded-2xl border border-indigo-100 bg-white/95 p-6 flex items-center gap-4 shadow-soft',
                className
              )}
              role="status"
              aria-live="polite"
            >
              <RotatingLogoCore size={40} ringSize={70} />
              <div>
                <p className="font-display font-semibold text-navy text-sm">{message}</p>
                <p className="text-xs text-neutralgray mt-0.5">{subMessage}</p>
              </div>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  );
}
