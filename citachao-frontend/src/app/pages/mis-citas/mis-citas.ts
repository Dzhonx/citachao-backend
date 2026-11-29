/*import { Component } from '@angular/core';

 @Component({
  imports: [],
  selector: 'app-mis-citas',
  styleUrl: './mis-citas.css',
  templateUrl: './mis-citas.html',
})
export class MisCitas {}
 */

import { Component, inject, OnInit, signal } from '@angular/core';
import { ApiError } from '../../interceptors/error-interceptor';
import { MensajeUI } from '../../models/modelos';
import { CitaStore } from '../../stores/cita.store';

@Component({
  selector: 'app-mis-citas',
  standalone: true,
  template: `
    <section class="contenedor">
      <div class="header">
        <h2>Mis citas registradas ({{ store.total() }})</h2>
        <button class="btn-sec" (click)="store.cargar()">Actualizar</button>
      </div>

      @if (mensaje()) {
        <div [class]="mensaje()!.tipo === 'ok' ? 'alerta alerta-ok' : 'alerta alerta-error'">
          {{ mensaje()!.texto }}
        </div>
      }

      @if (store.cargando()) {
        <p class="estado">Cargando citas…</p>
      } @else if (store.error()) {
        <div class="alerta alerta-error">{{ store.error() }}</div>
      } @else if (store.citas().length === 0) {
        <p class="estado">No hay citas registradas.</p>
      } @else {
        <div class="tabla-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Paciente</th>
                <th>Especialidad</th>
                <th>Médico</th>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (c of store.citas(); track c.id) {
                <tr>
                  <td>{{ c.id }}</td>
                  <td>{{ c.paciente }}</td>
                  <td>{{ c.medico?.especialidad?.nombre ?? '—' }}</td>
                  <td>{{ c.medico?.nombre }}</td>
                  <td>{{ c.fecha }}</td>
                  <td>{{ c.hora }}</td>
                  <td>
                    <button class="btn-danger" (click)="cancelar(c.id)">Cancelar</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
  styles: [`
    .contenedor { max-width: 920px; margin: 1.5rem auto; padding: 0 1rem; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .tabla-wrap { overflow-x: auto; background: #fff; border-radius: 8px; border: 1px solid #cbd5e1; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 0.75rem 1rem; text-align: left; border-bottom: 1px solid #e2e8f0; }
    th { background: #f1f5f9; font-weight: 600; }
    .btn-danger { background: #dc2626; color: #fff; border: none; padding: 0.4rem 0.75rem; border-radius: 5px; cursor: pointer; }
    .btn-sec { background: #e2e8f0; border: none; padding: 0.5rem 0.9rem; border-radius: 6px; cursor: pointer; }
    .estado { padding: 1.5rem; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; text-align: center; }
    .alerta { padding: 0.85rem 1rem; border-radius: 6px; margin-bottom: 1rem; }
    .alerta-ok { background: #dcfce7; color: #166534; }
    .alerta-error { background: #fee2e2; color: #991b1b; }
  `]
})
export class MisCitasComponent implements OnInit {
  readonly store = inject(CitaStore);
  readonly mensaje = signal<MensajeUI | null>(null);

  ngOnInit(): void {
    this.store.cargar();
  }

  cancelar(id: number): void {
    if (!confirm('¿Está seguro de cancelar esta cita médica?')) return;

    this.store.eliminar(id).subscribe({
      next: () => this.mensaje.set({ tipo: 'ok', texto: 'Cita cancelada correctamente.' }),
      error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
    });
  }
}