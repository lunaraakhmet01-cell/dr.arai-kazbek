import re
from django.db import models


class AppointmentRequest(models.Model):
    class Status(models.TextChoices):
        NEW = 'new', 'Новая заявка'
        CONTACTED = 'contacted', 'Связались'
        SCHEDULED = 'scheduled', 'Записан на приём'
        COMPLETED = 'completed', 'Приём завершён'
        CANCELLED = 'cancelled', 'Отменена'

    class Language(models.TextChoices):
        RU = 'ru', 'Русский'
        KK = 'kk', 'Қазақша'

    name = models.CharField('Имя пациента', max_length=120)
    phone = models.CharField('Телефон / WhatsApp', max_length=40)
    service = models.CharField('Выбранная услуга', max_length=160, blank=True)
    problem = models.TextField('Описание проблемы / комментарий', blank=True)
    language = models.CharField(
        'Язык заявки',
        max_length=5,
        choices=Language.choices,
        default=Language.RU,
    )
    status = models.CharField(
        'Статус обработки',
        max_length=20,
        choices=Status.choices,
        default=Status.NEW,
        db_index=True,
    )
    scheduled_for = models.DateTimeField('Дата и время приёма', null=True, blank=True)
    admin_note = models.TextField('Заметка администратора', blank=True)
    created_at = models.DateTimeField('Дата заявки', auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField('Обновлено', auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Заявка с сайта'
        verbose_name_plural = 'Заявки с сайта'

    def __str__(self) -> str:
        return f'#{self.pk} — {self.name} ({self.phone})'

    @property
    def normalized_whatsapp_digits(self) -> str:
        digits = re.sub(r'\D', '', self.phone or '')
        if len(digits) == 11 and digits.startswith('8'):
            digits = '7' + digits[1:]
        elif len(digits) == 10:
            digits = '7' + digits
        return digits
