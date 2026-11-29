/* import { Service } from '@angular/core';

@Service()
export class CitaStore {}
 */

import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiError } from '../interceptors/error-interceptor';
import { Cita, CitaRequest } from '../models/modelos';
import { CitaService } from '../services/cita';

@Injectable({ providedIn: 'root' })
export class CitaStore {
    private readonly api = inject(CitaService);

    readonly citas = signal<Cita[]>([]);
    readonly cargando = signal(false);
    readonly error = signal<string | null>(null);
    readonly total = computed(() => this.citas().length);

    cargar(): void {
        this.cargando.set(true);
        this.error.set(null);
        this.api.listar().subscribe({
            next: (lista) => {
                this.citas.set(lista);
                this.cargando.set(false);
            },
            error: (e: ApiError) => {
                this.error.set(e.message);
                this.cargando.set(false);
            }
        });
    }

    agendar(body: CitaRequest): Observable<Cita> {
        return this.api.agendar(body).pipe(
            tap((nueva) => this.citas.update((lista) => [...lista, nueva]))
        );
    }

    eliminar(id: number): Observable<void> {
        return this.api.eliminar(id).pipe(
            tap(() => this.citas.update((lista) => lista.filter((c) => c.id !== id)))
        );
    }
}