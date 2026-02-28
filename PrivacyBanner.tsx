import { useState, useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

export default function PrivacyBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasAccepted = localStorage.getItem('peres_privacy_accepted');
    if (!hasAccepted) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('peres_privacy_accepted', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] bg-[#050A18] border-t border-white/10 p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] animate-in slide-in-from-bottom-full duration-500">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-start md:items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#00D47E]/20 flex items-center justify-center shrink-0 mt-1 md:mt-0">
            <ShieldCheck className="w-4 h-4 text-[#00D47E]" strokeWidth={2.5} />
          </div>
          <p className="text-[12.5px] text-slate-300 leading-relaxed">
            Utilizamos cookies e tecnologias semelhantes para melhorar a sua experiência. Seus dados são protegidos com criptografia de ponta a ponta, em conformidade com a LGPD e normas do CFM.
          </p>
        </div>
        <div className="flex gap-3 w-full md:w-auto shrink-0">
          <button 
            onClick={handleAccept}
            className="flex-1 md:flex-none px-6 py-2.5 rounded-xl bg-[#00D47E] text-[#050A18] text-[12px] font-extrabold uppercase tracking-wider transition-all hover:bg-[#00E88A] hover:-translate-y-0.5"
          >
            Concordar e Fechar
          </button>
          <button 
            onClick={() => setIsVisible(false)}
            className="p-2.5 rounded-xl bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors md:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
