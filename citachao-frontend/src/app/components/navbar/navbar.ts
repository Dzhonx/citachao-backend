/* import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {}
 */

import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="brand">
        <strong>CitaChao</strong>
        <span>Hospital Bicentenario de Chao (EsSalud)</span>
      </div>
      <div class="links">
        <a routerLink="/agendar" routerLinkActive="activo">Agendar cita</a>
        <a routerLink="/mis-citas" routerLinkActive="activo">Mis citas</a>
        <a routerLink="/admin" routerLinkActive="activo">Administración</a>
      </div>
    </nav>
  `,
  styles: [`
    .navbar { background: #1e293b; color: #fff; padding: 0.9rem 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
    .brand { display: flex; align-items: center; gap: 0.75rem; }
    .brand strong { font-size: 1.2rem; color: #38bdf8; }
    .brand span { font-size: 0.9rem; color: #cbd5e1; }
    .links { display: flex; gap: 1rem; }
    .links a { color: #e2e8f0; text-decoration: none; padding: 0.4rem 0.75rem; border-radius: 6px; font-weight: 500; }
    .links a.activo, .links a:hover { background: #0284c7; color: #fff; }
  `]
})
export class NavbarComponent { }