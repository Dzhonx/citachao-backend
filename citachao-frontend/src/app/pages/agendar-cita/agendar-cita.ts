/* import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-agendar-cita',
  styleUrl: './agendar-cita.css',
  templateUrl: './agendar-cita.html',
})
export class AgendarCita {}
 */

import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiError } from '../../interceptors/error-interceptor';
import { Especialidad, Medico, MensajeUI } from '../../models/modelos';
import { EspecialidadService } from '../../services/especialidad';
import { MedicoService } from '../../services/medico';
import { CitaStore } from '../../stores/cita.store';

@Component({
  selector: 'app-agendar-cita',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="contenedor">
      <h2>Agendar cita médica</h2>

      @if (mensaje()) {
        <div [class]="mensaje()!.tipo === 'ok' ? 'alerta alerta-ok' : 'alerta alerta-error'">
          {{ mensaje()!.texto }}
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="guardar()" class="card">
        <div class="campo">
          <label for="paciente">Nombre del asegurado / paciente *</label>
          <input id="paciente" type="text" formControlName="paciente" placeholder="Ej. Luis García" />
          @if (form.controls.paciente.touched && form.controls.paciente.invalid) {
            <small class="error-campo">El nombre del paciente es obligatorio.</small>
          }
        </div>

        <div class="campo">
          <label for="especialidad">Especialidad *</label>
          <select id="especialidad" formControlName="especialidadId">
            <option [ngValue]="0">-- Seleccione especialidad --</option>
            @for (e of especialidades(); track e.id) {
              <option [ngValue]="e.id">{{ e.nombre }}</option>
            }
          </select>
        </div>

        <div class="campo">
          <label for="medico">Médico disponible *</label>
          <select id="medico" formControlName="medicoId">
            <option [ngValue]="0">-- Seleccione médico --</option>
            @for (m of medicosFiltrados(); track m.id) {
              <option [ngValue]="m.id">{{ m.nombre }}</option>
            }
          </select>
          @if (especialidadSel() > 0 && medicosFiltrados().length === 0) {
            <small class="error-campo">No hay médicos registrados para esta especialidad.</small>
          }
        </div>

        <div class="fila">
          <div class="campo">
            <label for="fecha">Fecha *</label>
            <input id="fecha" type="date" formControlName="fecha" />
          </div>

          <div class="campo">
            <label for="hora">Hora *</label>
            <select id="hora" formControlName="hora">
              <option value="">-- Seleccione hora --</option>
              @for (h of horariosBase; track h) {
                <option [value]="h">{{ h }}</option>
              }
            </select>
          </div>
        </div>

        <button type="submit" class="btn-primario">Confirmar cita</button>
      </form>
    </section>
  `,
  styles: [`
    .contenedor { max-width: 650px; margin: 1.5rem auto; padding: 0 1rem; }
    .card { background: #fff; padding: 1.5rem; border-radius: 8px; border: 1px solid #cbd5e1; display: flex; flex-direction: column; gap: 1rem; }
    .campo { display: flex; flex-direction: column; gap: 0.35rem; flex: 1; }
    .fila { display: flex; gap: 1rem; flex-wrap: wrap; }
    input, select { padding: 0.6rem; border: 1px solid #94a3b8; border-radius: 6px; font-size: 1rem; }
    .error-campo { color: #dc2626; font-size: 0.85rem; }
    .btn-primario { background: #0284c7; color: #fff; border: none; padding: 0.75rem; border-radius: 6px; font-size: 1rem; font-weight: 600; cursor: pointer; }
    .btn-primario:hover { background: #0369a1; }
    .alerta { padding: 0.85rem 1rem; border-radius: 6px; margin-bottom: 1rem; font-weight: 500; }
    .alerta-ok { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .alerta-error { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }
  `]
})
export class AgendarCitaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly espService = inject(EspecialidadService);
  private readonly medService = inject(MedicoService);
  readonly store = inject(CitaStore);

  readonly especialidades = signal<Especialidad[]>([]);
  readonly medicos = signal<Medico[]>([]);
  readonly especialidadSel = signal<number>(0);
  readonly mensaje = signal<MensajeUI | null>(null);

  readonly horariosBase = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '15:00', '15:30', '16:00'];

  readonly form = this.fb.nonNullable.group({
    paciente: ['', [Validators.required]],
    especialidadId: [0, [Validators.min(1)]],
    medicoId: [0, [Validators.min(1)]],
    fecha: ['2026-12-01', [Validators.required]],
    hora: ['09:00', [Validators.required]]
  });

  readonly medicosFiltrados = computed(() =>
    this.medicos().filter((m) => m.especialidad?.id === this.especialidadSel())
  );

  ngOnInit(): void {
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

    this.store.cargar();

    this.form.controls.especialidadId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((id) => {
        this.especialidadSel.set(Number(id));
        this.form.controls.medicoId.reset(0);
      });
  }

  guardar(): void {
    this.mensaje.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const medicoId = Number(v.medicoId);

    const ocupada = this.store.citas().some(
      (c) => c.medico?.id === medicoId && c.fecha === v.fecha && c.hora === v.hora
    );

    if (ocupada) {
      this.mensaje.set({ tipo: 'error', texto: 'Horario no disponible' });
      return;
    }

    this.store
      .agendar({
        paciente: v.paciente.trim(),
        fecha: v.fecha,
        hora: v.hora,
        medico: { id: medicoId }
      })
      .subscribe({
        next: () => {
          this.mensaje.set({ tipo: 'ok', texto: 'Cita registrada correctamente' });
          this.form.reset({
            paciente: '',
            especialidadId: 0,
            medicoId: 0,
            fecha: '2026-12-01',
            hora: '09:00'
          });
          this.especialidadSel.set(0);
        },
        error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
      });
  }
}