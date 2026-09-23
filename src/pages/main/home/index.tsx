import {
  Background,
  HomeLayer1,
  HomeLayer2,
  HomeLayer3,
  HomeLayer4,
  HomeLayer5,
} from "@/assets/images";
import BaseView from "@/components/layout/BaseView";

export default function HomePage() {
  return (
    <BaseView>
      <div className="relative w-full h-full overflow-hidden font-['DM_Sans']">
        <style>{`
        @keyframes float-layer-1 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes float-layer-2 {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-8px) translateX(2px); }
        }
        @keyframes float-layer-3 {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-6px) scale(1.01); }
        }
        @keyframes float-layer-4 {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-10px) translateX(-2px); }
        }
        @keyframes float-layer-5 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
      `}</style>

        <img
          src={Background}
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
        />

        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="relative w-full h-full">
            <img
              src={HomeLayer1}
              alt="Layer 1"
              style={{ animation: "float-layer-1 6s ease-in-out infinite" }}
              className="absolute inset-0 w-full h-full object-contain z-10 pointer-events-none"
            />
            <img
              src={HomeLayer2}
              alt="Layer 2"
              style={{ animation: "float-layer-2 7s ease-in-out infinite" }}
              className="absolute inset-0 w-full h-full object-contain z-20 pointer-events-none"
            />
            <img
              src={HomeLayer3}
              alt="Layer 3"
              style={{ animation: "float-layer-3 8s ease-in-out infinite" }}
              className="absolute inset-0 w-full h-full object-contain z-30 pointer-events-none"
            />
            <img
              src={HomeLayer4}
              alt="Layer 4"
              style={{ animation: "float-layer-4 9s ease-in-out infinite" }}
              className="absolute inset-0 w-full h-full object-contain z-40 pointer-events-none"
            />
            <img
              src={HomeLayer5}
              alt="Layer 5"
              style={{ animation: "float-layer-5 10s ease-in-out infinite" }}
              className="absolute inset-0 w-full h-full object-contain z-50 pointer-events-none"
            />
          </div>
        </div>
      </div>
    </BaseView>
  );
}
