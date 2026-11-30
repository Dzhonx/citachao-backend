/* import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-admin-panel',
  styleUrl: './admin-panel.css',
  templateUrl: './admin-panel.html',
})
export class AdminPanel {}
 */

import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiError } from '../../interceptors/error-interceptor';
import { Especialidad, Medico, MensajeUI } from '../../models/modelos';
import { EspecialidadService } from '../../services/especialidad';
import { MedicoService } from '../../services/medico';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="contenedor">
      <h2>Panel de Administración</h2>

      @if (mensaje()) {
        <div [class]="mensaje()!.tipo === 'ok' ? 'alerta alerta-ok' : 'alerta alerta-error'">
          {{ mensaje()!.texto }}
        </div>
      }

      <div class="grid">
        <div class="card">
          <h3>Registrar Especialidad</h3>
          <form [formGroup]="formEsp" (ngSubmit)="guardarEspecialidad()">
            <input type="text" formControlName="nombre" placeholder="Ej. Cardiología" />
            <button type="submit" [disabled]="formEsp.invalid">Guardar especialidad</button>
          </form>

          <h4>Especialidades registradas</h4>
          <ul>
            @for (e of especialidades(); track e.id) {
              <li><strong>#{{ e.id }}</strong> — {{ e.nombre }}</li>
            } @empty {
              <li>Sin especialidades registradas.</li>
            }
          </ul>
        </div>

        <div class="card">
          <h3>Registrar Médico</h3>
          <form [formGroup]="formMed" (ngSubmit)="guardarMedico()">
            <input type="text" formControlName="nombre" placeholder="Ej. Dr. Juan Perez" />
            <select formControlName="especialidadId">
              <option [ngValue]="0">-- Especialidad --</option>
              @for (e of especialidades(); track e.id) {
                <option [ngValue]="e.id">{{ e.nombre }}</option>
              }
            </select>
            <button type="submit" [disabled]="formMed.invalid">Guardar médico</button>
          </form>

          <h4>Médicos registrados</h4>
          <ul>
            @for (m of medicos(); track m.id) {
              <li><strong>#{{ m.id }}</strong> — {{ m.nombre }} ({{ m.especialidad?.nombre ?? 'Sin esp.' }})</li>
            } @empty {
              <li>Sin médicos registrados.</li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .contenedor { max-width: 960px; margin: 1.5rem auto; padding: 0 1rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.5rem; }
    .card { background: #fff; padding: 1.25rem; border: 1px solid #cbd5e1; border-radius: 8px; }
    form { display: flex; flex-direction: column; gap: 0.6rem; margin-bottom: 1rem; }
    input, select { padding: 0.55rem; border: 1px solid #94a3b8; border-radius: 6px; }
    button { background: #0f172a; color: #fff; border: none; padding: 0.6rem; border-radius: 6px; cursor: pointer; }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    ul { padding-left: 1.2rem; }
    li { margin-bottom: 0.35rem; }
    .alerta { padding: 0.85rem 1rem; border-radius: 6px; margin-bottom: 1rem; }
    .alerta-ok { background: #dcfce7; color: #166534; }
    .alerta-error { background: #fee2e2; color: #991b1b; }
  `]
})
export class AdminPanelComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly espService = inject(EspecialidadService);
  private readonly medService = inject(MedicoService);

  readonly especialidades = signal<Especialidad[]>([]);
  readonly medicos = signal<Medico[]>([]);
  readonly mensaje = signal<MensajeUI | null>(null);

  readonly formEsp = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]]
  });

  readonly formMed = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    especialidadId: [0, [Validators.min(1)]]
  });

  ngOnInit(): void {
    this.cargarTodo();
  }

  cargarTodo(): void {
    forkJoin({
      esp: this.espService.listar(),
      med: this.medService.listar()
    }).subscribe({
      next: ({ esp, med }) => {
        this.especialidades.set(esp);
        this.medicos.set(med);
      },
      error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
    });
  }

  guardarEspecialidad(): void {
    if (this.formEsp.invalid) return;
    const nombre = this.formEsp.getRawValue().nombre.trim();

    this.espService.crear({ nombre }).subscribe({
      next: () => {
        this.mensaje.set({ tipo: 'ok', texto: 'Especialidad registrada correctamente.' });
        this.formEsp.reset();
        this.cargarTodo();
      },
      error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
    });
  }

  guardarMedico(): void {
    if (this.formMed.invalid) return;
    const { nombre, especialidadId } = this.formMed.getRawValue();

    this.medService
      .crear({ nombre: nombre.trim(), especialidad: { id: Number(especialidadId) } })
      .subscribe({
        next: () => {
          this.mensaje.set({ tipo: 'ok', texto: 'Médico registrado correctamente.' });
          this.formMed.reset({ nombre: '', especialidadId: 0 });
          this.cargarTodo();
        },
        error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
      });
  }
}