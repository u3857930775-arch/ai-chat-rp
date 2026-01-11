
import React, { useMemo } from 'react';
import { BackgroundConfig } from './AdminPanel';

interface BackgroundProps {
  config: BackgroundConfig;
}

const BackgroundComponent: React.FC<BackgroundProps> = ({ config }) => {
  const stars = useMemo(() => {
    return Array.from({ length: config.starCount || 200 }).map((_, i) => (
      <div
        key={`star-${i}`}
        className="absolute bg-white rounded-full"
        style={{
          width: `${Math.random() * 1.5 + 0.5}px`,
          height: `${Math.random() * 1.5 + 0.5}px`,
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          animation: `realistic-twinkle ${Math.random() * 8 + 4}s linear infinite`,
          animationDelay: `${Math.random() * 12}s`,
        }}
      ></div>
    ));
  }, [config.starCount]);

  const pulsars = useMemo(() => {
    return Array.from({ length: 3 }).map((_, i) => {
      const beamLength = 70;
      return (
        <div
          key={`pulsar-container-${i}`}
          className="absolute flex items-center justify-center"
          style={{
            width: `${beamLength}px`,
            height: `${beamLength}px`,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animation: `beam-spin ${Math.random() * 3 + 2}s linear infinite`,
            animationDelay: `${Math.random() * 5}s`,
          }}
        >
          {/* The rotating beam */}
          <div
            className="absolute w-full h-px"
            style={{
              background: `linear-gradient(to right, transparent, rgba(180, 220, 255, 0.5), transparent)`,
            }}
          />
          {/* The core star */}
          <div
            key={`pulsar-core-${i}`}
            className="absolute w-1 h-1 bg-blue-100 rounded-full"
            style={{
              animation: `pulsar-pulse ${Math.random() * 1 + 0.5}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 15}s`,
            }}
          ></div>
        </div>
      );
    });
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full bg-[#00010f] overflow-hidden">
      {/* Cosmic Dust Layer */}
      <div 
        className="absolute inset-0 w-full h-full opacity-20"
        style={{
          backgroundImage: `url('https://www.transparenttextures.com/patterns/stardust.png')`,
          animation: 'dust-pan 120s linear infinite'
        }}
      ></div>

      {/* Realistic Stars */}
      <div className="absolute inset-0">
        {stars}
      </div>
      
      {/* Pulsars with Beams */}
      {pulsars}

      {/* Quasar */}
      <div
        className="absolute w-px h-px bg-white"
        style={{
          top: '20%',
          left: '80%',
          boxShadow: '0 0 30px 8px #fff, 0 0 50px 20px #add8e6, 0 0 75px 40px rgba(173, 216, 230, 0.5)',
          animation: 'quasar-shimmer 10s ease-in-out infinite',
          animationDelay: '3s',
        }}
      />

      {/* Galaxy Swirls */}
      <div
        className="absolute top-[10%] left-[5%] w-[50vw] h-[50vw] opacity-10"
        style={{
          background: 'radial-gradient(circle, rgba(200, 200, 255, 0.08) 10%, transparent 60%)',
          borderRadius: '50%',
          filter: 'blur(60px)',
          mixBlendMode: 'screen',
          animation: 'slow-spin 250s linear infinite',
        }}
      />
      <div
        className="absolute bottom-[5%] right-[10%] w-[40vw] h-[40vw] opacity-[0.07]"
        style={{
          background: 'radial-gradient(circle, rgba(255, 220, 200, 0.06) 5%, transparent 50%)',
          borderRadius: '50%',
          filter: 'blur(50px)',
          mixBlendMode: 'screen',
          animation: 'slow-spin 300s linear infinite reverse',
        }}
      />
       <div
        className="absolute top-[50%] left-[50%] w-[25vw] h-[25vw] opacity-[0.05]"
        style={{
          background: 'radial-gradient(circle, rgba(255, 200, 255, 0.05) 10%, transparent 60%)',
          borderRadius: '50%',
          filter: 'blur(40px)',
          mixBlendMode: 'screen',
          animation: 'slow-spin 400s linear infinite',
          transform: 'translate(-50%, -50%)'
        }}
      />

      {/* Layered Nebula 1 */}
      <div className="absolute top-[-40%] left-[-30%] w-[100vw] h-[100vh]">
          <div 
            className="absolute inset-0 rounded-full mix-blend-screen opacity-20 blur-3xl"
            style={{
              background: `radial-gradient(circle, ${config.nebula1Color1 || '#6c3da1'} 10%, ${config.nebula1Color2 || '#3a388a'} 40%, transparent 70%)`,
              animation: 'nebula-drift 90s ease-in-out infinite alternate',
            }}
          ></div>
           <div 
            className="absolute inset-0 rounded-full mix-blend-hard-light opacity-15 blur-2xl"
            style={{
              background: 'radial-gradient(circle, #e74c3c 10%, #c0392b 30%, transparent 60%)',
              animation: 'nebula-drift 120s ease-in-out infinite alternate-reverse',
            }}
          ></div>
      </div>

      {/* Layered Nebula 2 */}
       <div className="absolute bottom-[-50%] right-[-40%] w-[120vw] h-[120vh]">
           <div 
            className="absolute inset-0 rounded-full mix-blend-screen opacity-25 blur-3xl"
            style={{
              background: `radial-gradient(circle, ${config.nebula2Color1 || '#3498db'} 10%, #2980b9 30%, transparent 60%)`,
              animation: 'nebula-drift 110s ease-in-out infinite alternate',
            }}
          ></div>
      </div>

      {/* Supernova */}
      <div
        className="absolute bottom-[30%] left-[20%] w-2 h-2 bg-white rounded-full"
        style={{ animation: `supernova-flash ${config.supernovaFrequency || 25}s ease-out infinite`, animationDelay: '8s' }}
      ></div>
    </div>
  );
};

const Background = React.memo(BackgroundComponent);
export default Background;
