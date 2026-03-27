import React from 'react';
import { calcularSubtotalItem, calcularNeto, calcularIVA, calcularTotalCarrito } from '../utils/promo';

const Ticket = ({ venta, config }) => {
  if (!venta) return null;

  return (
    <div className="impresion-ticket">
      <div style={{ textAlign: 'center', marginBottom: '15px' }}>
        {config.logoUrl ? (
          <img src={config.logoUrl} alt="logo" style={{ maxHeight: '60px', maxWidth: '120px', marginBottom: '5px' }} />
        ) : (
          <div style={{ fontSize: '24px', fontWeight: 'bold', border: '2px solid black', display: 'inline-block', padding: '5px 10px', marginBottom: '5px' }}>
            {config.nombreNegocio.substring(0, 1)}
          </div>
        )}
        <h2 style={{ margin: '5px 0 0 0', fontSize: '18px', fontWeight: 'bold', textTransform: 'uppercase' }}>{config.nombreNegocio}</h2>
        {config.direccion && <p style={{ margin: '0', fontSize: '11px' }}>{config.direccion}</p>}
        {config.telefono && <p style={{ margin: '0', fontSize: '11px' }}>Tel: {config.telefono}</p>}
      </div>

      <div style={{ borderBottom: '1px solid black', borderTop: '1px solid black', margin: '10px 0', padding: '5px 0', fontSize: '11px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>FECHA: {new Date(venta.fecha).toLocaleDateString('es-AR')}</span>
          <span>HORA: {new Date(venta.fecha).toLocaleTimeString('es-AR', { hour12: false, hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div>TICKET: #{venta.id?.toString().slice(-6) || '---'}</div>
        <div>PAGO: {venta.metodoPago.toUpperCase()}</div>
      </div>

      <table style={{ width: '100%', marginBottom: '10px', fontSize: '12px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid black' }}>
            <th align="left" style={{ paddingBottom: '5px' }}>DESCRIPCION</th>
            <th align="right" style={{ paddingBottom: '5px' }}>TOTAL</th>
          </tr>
        </thead>
        <tbody>
          {venta.items.map((item, i) => {
            const subFinal = calcularSubtotalItem(item);
            return (
              <tr key={i}>
                <td style={{ padding: '8px 0 4px 0' }}>
                  <div style={{ fontWeight: 'bold' }}>{item.nombre.toUpperCase()}</div>
                  <div style={{ fontSize: '10px' }}>
                    {item.cantidad} UN x ${item.precio.toLocaleString('es-AR')}
                    {item.descuento > 0 && ` (-${item.descuento}%)`}
                  </div>
                  {item.promoRule && (
                    <div style={{ fontSize: '10px', fontStyle: 'italic' }}>
                      PROMO: {item.promoRule}
                    </div>
                  )}
                </td>
                <td align="right" valign="bottom" style={{ fontWeight: 'bold' }}>${subFinal.toLocaleString('es-AR')}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div style={{ borderTop: '2px solid black', paddingTop: '8px', marginTop: '5px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold' }}>
          <span>TOTAL</span>
          <span>${calcularTotalCarrito(venta.items).toLocaleString('es-AR')}</span>
        </div>
      </div>

      <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '11px' }}>
        <div style={{ borderTop: '1px dashed #000', paddingTop: '10px' }}>
          {config.mensajePie || '¡GRACIAS POR SU COMPRA!'}
        </div>
        <div style={{ marginTop: '5px', fontSize: '9px', opacity: 0.7 }}>
          SISTEMA POS CAJERO v1.0
        </div>
      </div>
    </div>
  );
};

export default Ticket;
