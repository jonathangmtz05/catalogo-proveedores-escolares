/**
 * PM2 - Catálogo de Proveedores Escolares (producción OCI)
 *
 * Uso:
 *   pm2 start ecosystem.config.cjs
 *   pm2 save
 */
module.exports = {
  apps: [
    {
      name: 'api-proveedores',
      cwd: './backend',
      script: 'src/server.js',
      node_args: '--enable-source-maps',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        PORT: 4000,
      },
      // Logs (pm2-logrotate se encarga de rotarlos)
      out_file: './logs/api-out.log',
      error_file: './logs/api-error.log',
      log_date_format: 'YYYY-MM-DDTHH:mm:ssZ',
      merge_logs: true,
      time: true,
    },
  ],
};
