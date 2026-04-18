import PageTitle from '../../components/ui/PageTitle.jsx';
import SearchFilters from './SearchFilters.jsx';
import ListSlc from './ListSlc.jsx';
import HelpSection from '../../components/shared/help/HelpSection.jsx';
import ArsenalFarmaHelp from '../../components/shared/help/ArsenalFarmaHelp.jsx';
import { useArsenalFarma } from './ArsenalFarmaApp.jsx';

const Index = ({ estados = [] }) => {
  const { showHelp } = useArsenalFarma();

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="text-slate-600 dark:text-slate-300">
        <PageTitle>Solicitudes Arsenal Farmacológico</PageTitle>
        <p className="text-sm">Gestione las solicitudes de incorporación y eliminación de medicamentos.</p>
      </div>

      <div className="flex-1 w-full">
        <SearchFilters estados={estados} />
      </div>

      {/* Sección Ayuda Desplegable Refactorizada */}
      <HelpSection isVisible={showHelp}>
        <ArsenalFarmaHelp />
      </HelpSection>

      <ListSlc />
    </div>
  );
};

export default Index;
