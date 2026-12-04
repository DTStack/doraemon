const { Controller } = require('egg');

class ZentaoCalendarController extends Controller {
    async visit() {
        await this.ctx.model.AppCenters.increment('clickCount', {
            where: { appUrl: '/page/zentao-calendar', appType: 0, status: 1 },
        });
        this.ctx.status = 204;
    }

    async month() {
        const { name, month } = this.ctx.query;
        this.ctx.set('Cache-Control', 'no-store');
        try {
            const result = await this.ctx.service.zentaoCalendar.monthRecords(name, month);
            this.ctx.body = { success: true, data: result };
        } catch (error) {
            if (![400, 404, 502].includes(error.status)) throw error;
            this.ctx.status = error.status;
            this.ctx.body = { success: false, message: error.message };
        }
    }
}

module.exports = ZentaoCalendarController;
