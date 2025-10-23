package com.example.order.service;
import com.example.order.model.Order;
import com.example.order.repo.OrderRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class OrderService {
  private final OrderRepository repo;
  private final KafkaTemplate<String, String> kafka;
  private final WebClient storeClient;

  public OrderService(OrderRepository repo, KafkaTemplate<String, String> kafka, @Value("${app.storeUrl}") String storeUrl){
    this.repo = repo;
    this.kafka = kafka;
    this.storeClient = WebClient.create(storeUrl);
  }

  @Transactional
  public Order create(Order order){
    // Reserve stock synchronously
    order.getItems().forEach(i -> {
      storeClient.post().uri("/api/products/{id}/reserve?qty={q}", i.getProductId(), i.getQuantity())
        .retrieve().toBodilessEntity().block();
    });
    order.setStatus("CREATED");
    Order saved = repo.save(order);
    kafka.send("order.created", saved.getId().toString());
    return saved;
  }
}
