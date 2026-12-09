// Registers every AG Charts Community module once per page, before any chart
//
// The Module Registry is page-wide (module-registry docs: "Every module must be registered
// before a chart can use it", and registering again is ignored). Registering the
// AllCommunityModule bundle here means no example depends on another having run first.
// Examples about per-chart registration pass `modules` to AgCharts.create themselves.
import { AllCommunityModule, ModuleRegistry } from 'ag-charts-community';

ModuleRegistry.registerModules([AllCommunityModule]);
