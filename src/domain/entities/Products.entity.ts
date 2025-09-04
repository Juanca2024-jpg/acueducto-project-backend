import { Decimal } from "@prisma/client/runtime/library";

export class ProductsEntity {
  constructor(
    /**
     * ID único del producto.
     */
    public idProduct: string,
    /**
     * URL de la imagen del producto.
     */ 
    public image: string,
    /**
     * Código de barras del producto. 
     **/
    public sku: string,
    /**
     * Título del producto.
     **/
    public title: string,
    /**
     * Descripción del producto.
     **/
    public description: string,
    /**
     * Precio del producto.
     **/
    public price: Decimal,
    /**
     * Nombre de la marca del producto.
     **/
    public nameBrand: string,
  ) {}
}
