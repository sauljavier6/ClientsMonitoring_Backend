// src/controllers/userController.ts
import { Request, Response } from "express";
import User from "../../models/User";
import { Op } from "sequelize";
import Ticket from "../../models/Ticket";
import { findNetSuiteTicket } from "../../services/ticket.service";
import sequelize from "../../config/database";
import { QueryTypes } from "sequelize";
import ExcelJS from "exceljs";

export async function getUserByTelefono(req: Request, res: Response) {
  try {
    const Phone = req.query.Phone as string;
    if (!Phone) {
      return res.status(400).json({ error: "El parámetro 'telefono' es obligatorio" });
    }

    const user = await User.findOne({ where: { Phone: Phone } });
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error al buscar el usuario" });
  }
}

export async function createUser(req: Request, res: Response) {
  try {
    const { Name, Phone, Email, Pais, Termsandconditions, Ticket: NumeroTicket, IsWhatsapp, MotivoCompra, Sucursal } = req.body;

    if (!Name || !Phone || !Email || !Pais || !NumeroTicket || !MotivoCompra || !Sucursal) {
      return res.status(400).json({ message: "❌ Faltan campos obligatorios." });
    }

    if (Termsandconditions !== true || !/^\d{25}$/.test(NumeroTicket)) {
      return res.status(400).json({ message: "Ticket o consentimiento no válido." });
    }
    const existingTicket = await Ticket.findOne({ where: { NumeroTicket } });
    if (existingTicket) return res.status(409).json({ message: "Ticket ya registrado." });
    const ticket = await findNetSuiteTicket(NumeroTicket);
    if (!ticket) return res.status(404).json({ message: "Ticket no encontrado en NetSuite." });
    if (ticket.Sucursal !== String(Sucursal)) return res.status(400).json({ message: "La sucursal seleccionada no coincide con el ticket." });
    const user = await sequelize.transaction(async transaction => {
      let customer = await User.findOne({ where: { [Op.or]: [{ Phone }, { Email }, { Name }] }, transaction });
      if (!customer) customer = await User.create({
        Name, Phone, Pais, Email, Termsandconditions, State: true, IsWhatsapp, MotivoCompra, Sucursal
      }, { transaction });
      await Ticket.create({ NumeroTicket, ID_User: customer.ID_User, ...ticket }, { transaction });
      return customer;
    });
    return res.status(201).json({ message: "✅ Visita Registrada", user });
  } catch (error) {
    console.error("❌ Error en createUser:", error);
    return res.status(500).json({ error: "❌ Error al crear el usuario o ticket" });
  }
}

export async function getReporte(req: Request, res: Response) {
  try {
    const reporte: any[] = await sequelize.query(`
      SELECT 
        u."Name",
        u."Phone",
        u."Email",
        u."MotivoCompra",
        u."Sucursal",
        u."IsWhatsapp",
        t."NumeroTicket",
        u."createdAt"
      FROM "User" u
      LEFT JOIN "Ticket" t 
        ON t."ID_User" = u."ID_User"
    `, {
      type: QueryTypes.SELECT
    });

    // Crear workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Reporte");

    // Columnas
    worksheet.columns = [
      { header: "Nombre", key: "Name", width: 35 },
      { header: "Teléfono", key: "Phone", width: 20 },
      { header: "Correo", key: "Email", width: 35 },
      { header: "Motivo Compra", key: "MotivoCompra", width: 20 },
      { header: "Sucursal", key: "Sucursal", width: 25 },
      { header: "WhatsApp", key: "IsWhatsapp", width: 15 },
      { header: "Número Ticket", key: "NumeroTicket", width: 35 },
      { header: "Fecha", key: "createdAt", width: 25 },
    ];

    // Agregar filas
    worksheet.addRows(reporte);

    // Encabezados en negrita
    worksheet.getRow(1).font = {
      bold: true
    };

    // Descargar excel
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="reporte-clientes.xlsx"'
    );

    await workbook.xlsx.write(res);

    res.end();

  } catch (error: any) {
    console.error("❌ Error en getReporte:", error);

    return res.status(500).json({
      success: false,
      message: "❌ Error al generar reporte",
      error: error.message
    });
  }
}