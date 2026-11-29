import { Routes } from '@angular/router';
import { AdminPanelComponent } from './pages/admin-panel/admin-panel';
import { AgendarCitaComponent } from './pages/agendar-cita/agendar-cita';
import { MisCitasComponent } from './pages/mis-citas/mis-citas';

export const routes: Routes = [
    { path: '', redirectTo: 'agendar', pathMatch: 'full' },
    { path: 'agendar', component: AgendarCitaComponent },
    { path: 'mis-citas', component: MisCitasComponent },
    { path: 'admin', component: AdminPanelComponent },
    { path: '**', redirectTo: 'agendar' }
];