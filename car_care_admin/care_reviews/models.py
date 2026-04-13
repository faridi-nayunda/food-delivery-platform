from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel


class Review(BaseModel):
    reviewer   = models.ForeignKey(User, related_name='reviews', on_delete=models.CASCADE)
    garage     = models.ForeignKey('care_garages.Garage', related_name='reviews', null=True, blank=True, on_delete=models.CASCADE)
    mechanic   = models.ForeignKey('care_mechanics.MechanicProfile', related_name='reviews', null=True, blank=True, on_delete=models.CASCADE)
    yard       = models.ForeignKey('care_yards.Yard', related_name='reviews', null=True, blank=True, on_delete=models.CASCADE)
    rating     = models.IntegerField()
    comment    = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'reviews'
        ordering = ['-primary_key']
        verbose_name = 'Review'
        verbose_name_plural = 'Reviews'

    def __str__(self):
        return f'Review #{self.primary_key} - {self.rating} stars'
