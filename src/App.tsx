import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Users, 
  UserRound, 
  Accessibility, 
  ShieldCheck, 
  GraduationCap, 
  Home, 
  Stethoscope, 
  Briefcase,
  Info,
  ChevronRight,
  Loader2,
  Calendar,
  FileText,
  ExternalLink,
  MapPin
} from 'lucide-react';
import { Benefit, BenefitCategory, SearchResult } from './types';
import { getGeneralBenefits, searchBenefits } from './services/geminiService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const CATEGORIES: { id: BenefitCategory; label: string; icon: any }[] = [
  { id: 'families', label: 'Семьи и дети', icon: Users },
  { id: 'pensioners', label: 'Пенсионеры', icon: UserRound },
  { id: 'disabled', label: 'Инвалиды', icon: Accessibility },
  { id: 'veterans', label: 'Ветераны', icon: ShieldCheck },
  { id: 'students', label: 'Студенты', icon: GraduationCap },
  { id: 'housing', label: 'Жилье', icon: Home },
  { id: 'medical', label: 'Медицина', icon: Stethoscope },
  { id: 'labor', label: 'Труд', icon: Briefcase },
  { id: 'other', label: 'Прочее', icon: Info },
];

export default function App() {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SearchResult | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<BenefitCategory | 'all'>('all');

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const result = await getGeneralBenefits();
      setData(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim() && !region.trim()) return;
    setLoading(true);
    try {
      const result = await searchBenefits(query || "все льготы", region);
      setData(result);
      setSelectedCategory('all');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBenefits = data?.benefits.filter(b => 
    selectedCategory === 'all' || b.category === selectedCategory
  ) || [];

  return (
    <div className="min-h-screen flex flex-col bg-bg-natural selection:bg-accent-soft/30">
      {/* Header */}
      <header className="px-6 md:px-[60px] pt-10 pb-5 flex flex-col md:flex-row justify-between items-baseline gap-4">
        <motion.h1 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-[36px] text-accent-dark font-header font-normal"
        >
          Навигатор льгот 2026
        </motion.h1>
        <motion.span 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-[14px] uppercase tracking-[2px] text-text-muted"
        >
          ГРАЖДАНАМ РФ
        </motion.span>
      </header>

      {/* Intro */}
      <section className="px-6 md:px-[60px] pb-8 max-w-[800px]">
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-[18px] leading-[1.6] text-text-main opacity-80"
        >
          Полный актуальный реестр мер социальной поддержки, индексаций и выплат на 2026 календарный год. 
          Все изменения вступили в силу с 1 января 2026 года.
        </motion.p>
      </section>

      {/* Search Bar */}
      <div className="px-6 md:px-[60px] mb-8">
        <motion.form 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onSubmit={handleSearch} 
          className="flex flex-col md:flex-row gap-3 max-w-4xl"
        >
          <div className="relative flex-[2]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-accent-soft" />
            <Input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по льготам (например, 'выплаты многодетным')..."
              className="pl-12 bg-white border-accent-soft/20 rounded-full h-[52px] text-base focus-visible:ring-accent-dark shadow-sm"
            />
          </div>
          <div className="relative flex-1">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-accent-soft" />
            <Input 
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder="Регион (например, 'Москва')..."
              className="pl-12 bg-white border-accent-soft/20 rounded-full h-[52px] text-base focus-visible:ring-accent-dark shadow-sm"
            />
          </div>
          <Button 
            type="submit" 
            disabled={loading}
            className="bg-accent-dark hover:bg-accent-dark/90 text-white rounded-full px-10 h-[52px] text-base font-medium transition-all active:scale-95"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Найти'}
          </Button>
        </motion.form>
      </div>

      {/* Categories Tabs */}
      <div className="px-6 md:px-[60px] mb-8 overflow-x-auto no-scrollbar">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex gap-3 pb-2"
        >
          <Button
            variant={selectedCategory === 'all' ? 'default' : 'outline'}
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full whitespace-nowrap px-6 ${selectedCategory === 'all' ? 'bg-accent-dark text-white' : 'bg-white border-accent-soft/30 text-accent-dark hover:bg-accent-dark/5'}`}
          >
            Все льготы
          </Button>
          {CATEGORIES.map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full whitespace-nowrap gap-2 px-6 ${selectedCategory === cat.id ? 'bg-accent-dark text-white' : 'bg-white border-accent-soft/30 text-accent-dark hover:bg-accent-dark/5'}`}
            >
              <cat.icon className="h-4 w-4" />
              {cat.label}
            </Button>
          ))}
        </motion.div>
      </div>

      {/* Main Content */}
      <main className="flex-1 px-6 md:px-[60px] pb-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-[300px] bg-white rounded-[32px] animate-pulse border border-accent-soft/10 shadow-sm" />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div 
              key={selectedCategory + (data?.summary || '')}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {filteredBenefits.length > 0 ? (
                filteredBenefits.map((benefit, idx) => (
                  <motion.div
                    key={benefit.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <BenefitCard benefit={benefit} />
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full py-20 text-center text-text-muted font-header italic text-lg">
                  Льготы в данной категории не найдены. Попробуйте изменить запрос.
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Footer */}
      <footer className="px-6 md:px-[60px] py-8 flex flex-col md:flex-row justify-between items-center gap-6 border-t border-divider bg-white">
        <div className="bg-accent-dark text-white px-5 py-2 rounded-full text-[12px] uppercase tracking-[1px] font-medium shadow-sm">
          Обновлено: Апрель 2026
        </div>
        <div className="text-[12px] text-text-muted text-center md:text-right max-w-md leading-relaxed">
          *Данные носят справочный характер. Требуется подтверждение на портале Госуслуг. 
          Информация получена с помощью ИИ на основе актуальных данных 2026 года.
        </div>
      </footer>
    </div>
  );
}


function BenefitCard({ benefit }: { benefit: Benefit }) {
  const Icon = CATEGORIES.find(c => c.id === benefit.category)?.icon || Info;

  return (
    <motion.div 
      layout
      className="benefit-card"
    >
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center">
          <div className="icon-circle">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-[22px] font-header font-normal text-accent-dark leading-tight">{benefit.title}</h2>
            <Badge variant="secondary" className="mt-1 bg-[#F0F2EB] text-accent-dark border-none">
              {CATEGORIES.find(c => c.id === benefit.category)?.label}
            </Badge>
          </div>
        </div>
      </div>

      <div className="space-y-4 flex-1">
        <p className="text-text-main/90 leading-relaxed">
          {benefit.description}
        </p>

        <div className="flex items-center gap-2 text-accent-soft font-header italic">
          <span className="text-[14px]">Размер/Суть:</span>
          <span className="text-[18px] font-bold">{benefit.amount}</span>
        </div>

        <Accordion className="w-full">
          <AccordionItem value="details" className="border-none">
            <AccordionTrigger className="py-2 hover:no-underline text-accent-dark font-medium">
              Подробнее об условиях
            </AccordionTrigger>
            <AccordionContent className="pt-2 space-y-4">
              <div>
                <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <ChevronRight className="h-3 w-3" /> Условия получения:
                </h4>
                <ul className="list-disc list-inside text-sm text-text-muted space-y-1">
                  {benefit.eligibility.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <FileText className="h-3 w-3" /> Необходимые документы:
                </h4>
                <ul className="list-disc list-inside text-sm text-text-muted space-y-1">
                  {benefit.documents.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-bg-natural p-4 rounded-2xl space-y-2">
                <div className="flex items-start gap-2 text-xs">
                  <ShieldCheck className="h-4 w-4 text-accent-soft shrink-0" />
                  <div>
                    <span className="font-bold text-accent-dark">Основание:</span> {benefit.legalReference}
                  </div>
                </div>
                <div className="flex items-start gap-2 text-xs">
                  <Calendar className="h-4 w-4 text-accent-soft shrink-0" />
                  <div>
                    <span className="font-bold text-accent-dark">Срок действия:</span> {benefit.validUntil}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-sm font-medium mb-1">Как оформить:</p>
                <p className="text-sm text-text-muted">{benefit.howToApply}</p>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="mt-6 pt-4 border-t border-divider flex justify-end">
        <Button variant="ghost" className="text-accent-dark hover:bg-[#F0F2EB] gap-2 text-sm">
          На Госуслуги <ExternalLink className="h-3 w-3" />
        </Button>
      </div>
    </motion.div>
  );
}
