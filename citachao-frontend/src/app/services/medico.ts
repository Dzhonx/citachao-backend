/* import { Service } from '@angular/core';

@Service()
export class Medico {}
 */

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Medico } from '../models/modelos';

@Injectable({ providedIn: 'root' })
export class MedicoService {
    private readonly http = inject(HttpClient);
    private readonly url = `${environment.apiUrl}/medicos`;

    listar(): Observable<Medico[]> {
        return this.http.get<Medico[]>(this.url);
    }

    crear(body: { nombre: string; especialidad: { id: number } }): Observable<Medico> {
        return this.http.post<Medico>(this.url, body);
    }
}