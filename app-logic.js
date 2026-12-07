$(document).ready(function(){
    const resultTemplate = '' + 
        '<div class="result-card">' +
            '{{#poster_path}}<img src="http://image.tmdb.org/t/p/w154{{poster_path}}" alt="Poster for {{title}}">{{/poster_path}}' +
            '<span class="pseudolink" data-movieid="{{id}}">{{title}}</span>' +
        '</div>';

    const apiKey = "e5f9460ff739648de5e97797539929aa";
    function search(){
        let searchURL = "https://api.themoviedb.org/3/search/movie";

        $.getJSON(searchURL, {api_key: apiKey, query: $("#searchInput").val()})
        .done(function(data){
            $("#searchResults").empty();

            if(data.results.length == 0){
                $("#searchResults").append("<p>No results found.</p>");
            }

            $.each(data.results, function(index, movie){
                $("#searchResults").append(Mustache.render(resultTemplate, movie));
            })
        })
        .fail(function(jqXHR, textStatus, errorThrown){
            $("#searchResults").empty();
            $("#searchResults").append("<p class='error-message'>There was an error retrieving the results: "
                + textStatus + errorThrown + "</p>");
        });
    }

    $("#searchButton").click(search);
});