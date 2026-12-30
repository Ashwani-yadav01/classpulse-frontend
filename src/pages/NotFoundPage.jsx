import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FloatingShapesCanvas } from '../components/three/FloatingShapesCanvas';
import { EASE_SMOOTH } from '../components/motion/MotionPrimitives';

export const NotFoundPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <div className="relative min-h-[calc(100vh-68px)] flex items-center justify-center px-4 py-16 bg-warm-mesh overflow-hidden">
      <FloatingShapesCanvas theme="light" shapeCount={7} className="absolute inset-0 z-0 opacity-90" />
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE_SMOOTH }}
        className="relative z-10 max-w-md w-full glass-card rounded-3xl p-8 sm:p-12 text-center space-y-6"
      >
        <motion.div
          animate={{ rotate: [0, -10, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0F4C5C] to-[#1A7488] text-white flex items-center justify-center mx-auto shadow-glow-teal"
        >
          <span className="material-symbols-outlined text-[32px]">explore</span>
        </motion.div>

        <div>
          <span className="font-headline text-6xl font-extrabold text-gradient-coral block tracking-tight">
            404
          </span>
          <h1 className="font-headline text-xl font-bold text-text-primary mt-2">
            Page Not Found
          </h1>
          <p className="font-body-sm text-body-sm text-text-secondary mt-2 leading-relaxed">
            The lecture session, dashboard view, or resource you are looking for does not exist or may have expired.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            to="/"
            className="h-12 px-6 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-glow-coral transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">home</span>
            <span>Back to Home</span>
          </Link>
          <button
            type="button"
            onClick={() => navigate(location.key !== 'default' ? -1 : '/')}
            className="h-12 px-6 rounded-xl bg-surface hover:bg-primary-fixed border border-border-neutral text-primary text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Go Back</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
